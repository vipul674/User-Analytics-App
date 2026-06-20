import { useEffect, useState } from "react";
import api from "../api";
import EventTimeline from "../components/EventTimeline";

function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  async function loadSessions(silent = false) {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError(null);
      const response = await api.get("/sessions");
      setSessions(response.data);
      // Auto-select the first session if nothing is selected and sessions exist
      if (response.data.length > 0 && !selectedSessionId) {
        loadSessionEvents(response.data[0].sessionId);
      }
    } catch (err) {
      console.error("Failed to load sessions:", err);
      setError("Failed to retrieve sessions from the backend API. Please make sure the Express backend server is running at http://localhost:5000 and connected to MongoDB.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function loadSessionEvents(sessionId) {
    setSelectedSessionId(sessionId);
    try {
      const response = await api.get(`/sessions/${sessionId}/events`);
      setEvents(response.data);
    } catch (err) {
      console.error("Failed to load session events:", err);
    }
  }

  useEffect(() => {
    loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Detect device information from user agent
  function getDeviceType(userAgent) {
    if (!userAgent) return "Desktop";
    const ua = userAgent.toLowerCase();
    if (ua.includes("mobile") || ua.includes("android") || ua.includes("iphone")) return "Mobile 📱";
    if (ua.includes("tablet") || ua.includes("ipad")) return "Tablet 📟";
    return "Desktop 💻";
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-slate-900/30 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 text-sm font-semibold">Retrieving session telemetry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-8 text-center max-w-xl mx-auto backdrop-blur-md shadow-xl my-10">
        <span className="text-4xl block mb-3">⚠️</span>
        <h3 className="text-lg font-bold text-rose-400 mb-2">Backend Connection Failed</h3>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {error}
        </p>
        <button
          onClick={() => loadSessions()}
          className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition shadow-lg shadow-rose-600/25"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Session List Pane */}
      <section className="lg:col-span-5 bg-[#0f172a]/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-white">Active Sessions</h2>
            <p className="text-xs text-slate-400">Select a unique tracking ID to view logs</p>
          </div>
          <button
            onClick={() => loadSessions(true)}
            disabled={refreshing}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition duration-150 disabled:opacity-50 text-xs font-semibold"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
            <span className="text-3xl block mb-2">📥</span>
            <p className="text-sm text-slate-400 font-semibold">No telemetry sessions captured yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-[250px] mx-auto">
              Please open the demo-page index file and click or load around to generate client logs.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {sessions.map((session) => (
              <button
                key={session.sessionId}
                onClick={() => loadSessionEvents(session.sessionId)}
                className={`w-full text-left border rounded-xl p-4 transition-all duration-200 ${
                  selectedSessionId === session.sessionId
                    ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/5 text-white"
                    : "border-slate-800 bg-[#1e293b]/30 text-slate-300 hover:border-slate-700 hover:bg-[#1e293b]/50"
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <p className="font-semibold text-xs font-mono truncate max-w-[200px]" title={session.sessionId}>
                    {session.sessionId}
                  </p>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300 whitespace-nowrap">
                    {session.eventCount} {session.eventCount === 1 ? "event" : "events"}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400 mt-2 border-t border-slate-800/80 pt-2">
                  <span className="flex items-center gap-1">
                    📁 <span className="font-semibold">{session.pagesVisited.length} page(s)</span>
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-[10px] text-slate-500">
                    Seen: {new Date(session.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Timeline Journey Pane */}
      <section className="lg:col-span-7 bg-[#0f172a]/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md min-h-[400px]">
        <div className="border-b border-slate-800 pb-4 mb-6">
          <h2 className="text-lg font-bold text-white">Chronological User Journey</h2>
          <p className="text-xs text-slate-400">Step-by-step audit trail logs generated during this tracking trace</p>
        </div>

        {selectedSessionId ? (
          <div>
            <div className="mb-4 p-3 bg-slate-900/50 rounded-xl border border-slate-800 text-xs text-slate-400 flex flex-wrap gap-4 items-center justify-between">
              <div>
                <span className="text-slate-500">Session ID:</span> <span className="font-mono text-indigo-300 font-bold">{selectedSessionId}</span>
              </div>
              <div>
                <span className="text-slate-500">Device:</span> <span className="text-slate-200 font-bold">{events.length > 0 ? getDeviceType(events[0].userAgent) : 'Desktop'}</span>
              </div>
            </div>
            <EventTimeline events={events} />
          </div>
        ) : (
          <div className="h-[300px] flex flex-col items-center justify-center text-center">
            <span className="text-3xl block mb-2">⏱️</span>
            <p className="text-sm text-slate-400 font-semibold">Select a session card</p>
            <p className="text-xs text-slate-500 mt-1">Select a trace on the left panel to load the visual event sequence</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Sessions;
