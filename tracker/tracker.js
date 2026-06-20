(function () {
  const API_BASE_URL = window.CF_ANALYTICS_API || "http://localhost:5000/api";
  const SESSION_KEY = "cf_session_id";
  let _inMemorySessionId = null;

  function generateSessionId() {
    return "sess_" + Date.now() + "_" + Math.random().toString(36).slice(2, 11);
  }

  function getSessionId() {
    let sessionId = null;
    try {
      sessionId = localStorage.getItem(SESSION_KEY);
    } catch (e) {
      console.warn("[CF-Analytics] LocalStorage access blocked. Falling back to in-memory session identifier.", e);
    }

    if (!sessionId) {
      if (_inMemorySessionId) {
        sessionId = _inMemorySessionId;
      } else {
        sessionId = generateSessionId();
        _inMemorySessionId = sessionId;
        try {
          localStorage.setItem(SESSION_KEY, sessionId);
        } catch (e) {
          console.warn("[CF-Analytics] LocalStorage write blocked. Session ID will not persist across reloads.", e);
        }
      }
    }
    return sessionId;
  }

  function getPageUrl() {
    if (window.location.protocol === "file:") {
      return window.location.pathname.split("/").pop() || "index.html";
    }
    return window.location.pathname || "/";
  }

  function logEventLocally(eventType, data) {
    console.log(`[CF-Analytics] Recorded ${eventType}:`, data);
    if (typeof window.onCFAnalyticsEvent === "function") {
      window.onCFAnalyticsEvent(eventType, data);
    }
  }

  async function sendEvent(eventData) {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(eventData)
      });
      if (response.ok) {
        logEventLocally(eventData.eventType, eventData);
      } else {
        console.error("Analytics backend error:", response.statusText);
      }
    } catch (error) {
      console.error("Analytics network request failed:", error);
    }
  }

  function trackPageView() {
    sendEvent({
      sessionId: getSessionId(),
      eventType: "page_view",
      pageUrl: getPageUrl(),
      timestamp: new Date().toISOString(),
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      userAgent: navigator.userAgent
    });
  }

  function trackClick(event) {
    // Avoid tracking clicks on the local analytics debugger overlay itself
    if (event.target.closest("#cf-analytics-logger")) {
      return;
    }

    sendEvent({
      sessionId: getSessionId(),
      eventType: "click",
      pageUrl: getPageUrl(),
      timestamp: new Date().toISOString(),
      x: event.clientX,
      y: event.clientY,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      userAgent: navigator.userAgent
    });
  }

  // Handle document loading states
  if (document.readyState === "complete" || document.readyState === "interactive") {
    trackPageView();
  } else {
    window.addEventListener("load", trackPageView);
  }
  document.addEventListener("click", trackClick);
})();
