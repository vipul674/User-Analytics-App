function EventTimeline({ events }) {
  if (!events.length) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-slate-500">No events found for this session.</p>
      </div>
    );
  }

  // Parse a simple string from User Agent to display cleanly
  function parseUserAgent(ua) {
    if (!ua) return "Unknown Browser";
    
    let browser = "Web Browser";
    let os = "OS";

    if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
    else if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Edge")) browser = "Edge";

    if (ua.includes("Windows")) os = "Windows";
    else if (ua.includes("Macintosh")) os = "macOS";
    else if (ua.includes("Linux")) os = "Linux";
    else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
    else if (ua.includes("Android")) os = "Android";

    return `${browser} on ${os}`;
  }

  // Calculate elapsed time from session start (first event)
  const firstEventTime = new Date(events[0].timestamp).getTime();

  function getOffset(currentTimestamp) {
    const elapsed = new Date(currentTimestamp).getTime() - firstEventTime;
    if (elapsed <= 0) return "Start";
    const seconds = (elapsed / 1000).toFixed(1);
    return `+${seconds}s`;
  }

  return (
    <div className="relative pl-6 border-l border-slate-800 space-y-6">
      {events.map((event) => {
        const isClick = event.eventType === "click";
        return (
          <div key={event._id} className="relative group">
            {/* Left circular node indicator */}
            <div className={`absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 bg-slate-900 transition-all duration-300 group-hover:scale-125 ${
              isClick 
                ? "border-pink-500 group-hover:shadow-[0_0_8px_rgba(244,114,182,0.6)]" 
                : "border-emerald-500 group-hover:shadow-[0_0_8px_rgba(52,211,153,0.6)]"
            }`} />

            {/* Event Content Box */}
            <div className="bg-slate-900/40 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all duration-200">
              <div className="flex items-center justify-between gap-4 mb-2 flex-wrap">
                <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded tracking-wide ${
                  isClick 
                    ? "bg-pink-500/10 text-pink-400 border border-pink-500/20" 
                    : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                }`}>
                  {isClick ? "🎯 CLICK INTERACTION" : "🟢 PAGE VIEW"}
                </span>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="font-semibold text-indigo-400">{getOffset(event.timestamp)}</span>
                  <span>•</span>
                  <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>

              {/* Event payload path */}
              <div className="text-sm font-medium text-slate-200 flex items-center gap-1.5 truncate">
                <span className="text-slate-500 font-mono font-normal">URL:</span>
                <span className="bg-slate-800/40 px-2 py-0.5 rounded text-slate-300 text-xs font-mono select-all">
                  {event.pageUrl}
                </span>
              </div>

              {/* Specific click parameters display */}
              {isClick && (
                <div className="grid grid-cols-2 gap-4 mt-3 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Click Coordinates:</span>
                    <span className="font-mono text-pink-400 font-bold">x: {event.x}px, y: {event.y}px</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Viewport Dimensions:</span>
                    <span className="font-mono text-slate-300">{event.viewportWidth} × {event.viewportHeight}</span>
                  </div>
                </div>
              )}

              {/* Meta browser footprint */}
              <div className="flex items-center gap-2 mt-3 text-[10px] text-slate-500 border-t border-slate-800/40 pt-2 font-medium">
                <span>💻 {parseUserAgent(event.userAgent)}</span>
                {event.viewportWidth && !isClick && (
                  <>
                    <span>•</span>
                    <span>Viewport: {event.viewportWidth}x{event.viewportHeight}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default EventTimeline;
