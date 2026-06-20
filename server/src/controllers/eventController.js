const Event = require("../models/Event");

async function createEvent(req, res) {
  try {
    const {
      sessionId,
      eventType,
      pageUrl,
      timestamp,
      x,
      y,
      viewportWidth,
      viewportHeight,
      userAgent
    } = req.body;

    if (!sessionId || !eventType || !pageUrl) {
      return res.status(400).json({
        message: "sessionId, eventType, and pageUrl are required"
      });
    }

    if (!["page_view", "click"].includes(eventType)) {
      return res.status(400).json({ message: "Invalid eventType" });
    }

    // Strict validation for click events
    if (eventType === "click") {
      if (
        x === undefined ||
        y === undefined ||
        viewportWidth === undefined ||
        viewportHeight === undefined ||
        !userAgent
      ) {
        return res.status(400).json({
          message: "Click events require coordinates (x, y), viewport dimensions (viewportWidth, viewportHeight), and userAgent"
        });
      }
      if (
        typeof x !== "number" ||
        typeof y !== "number" ||
        typeof viewportWidth !== "number" ||
        typeof viewportHeight !== "number"
      ) {
        return res.status(400).json({
          message: "x, y, viewportWidth, and viewportHeight must be numbers"
        });
      }
    }

    const event = await Event.create({
      sessionId,
      eventType,
      pageUrl,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      x,
      y,
      viewportWidth,
      viewportHeight,
      userAgent
    });

    return res.status(201).json(event);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function getSessions(req, res) {
  try {
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: "$sessionId",
          eventCount: { $sum: 1 },
          firstSeen: { $min: "$timestamp" },
          lastSeen: { $max: "$timestamp" },
          pagesVisited: { $addToSet: "$pageUrl" },
          viewCount: {
            $sum: { $cond: [{ $eq: ["$eventType", "page_view"] }, 1, 0] }
          },
          clickCount: {
            $sum: { $cond: [{ $eq: ["$eventType", "click"] }, 1, 0] }
          }
        }
      },
      { $sort: { lastSeen: -1 } }
    ]);

    return res.json(
      sessions.map((session) => ({
        sessionId: session._id,
        eventCount: session.eventCount,
        firstSeen: session.firstSeen,
        lastSeen: session.lastSeen,
        pagesVisited: session.pagesVisited,
        viewCount: session.viewCount || 0,
        clickCount: session.clickCount || 0
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function getSessionEvents(req, res) {
  try {
    const events = await Event.find({ sessionId: req.params.sessionId }).sort({
      timestamp: 1
    });

    return res.json(events);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function getHeatmapData(req, res) {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ message: "url query parameter is required" });
    }

    const clicks = await Event.find({
      pageUrl: url,
      eventType: "click"
    }).sort({ timestamp: -1 });

    return res.json(clicks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function getPages(req, res) {
  try {
    const pages = await Event.distinct("pageUrl");
    return res.json(pages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = {
  createEvent,
  getSessions,
  getSessionEvents,
  getHeatmapData,
  getPages
};
