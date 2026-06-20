import { useState, useEffect } from "react";
import Sessions from "./pages/Sessions";
import Heatmap from "./pages/Heatmap";
import api from "./api";

function App() {
  const [activeTab, setActiveTab] = useState("sessions");
  const [dbStatus, setDbStatus] = useState("connecting");
  const [stats, setStats] = useState({
    sessionsCount: 0,
    eventsCount: 0,
    clickCount: 0,
    viewCount: 0
  });

  async function fetchGlobalStats() {
    try {
      const response = await api.get("/sessions");
      const sessions = response.data;
      
      let totalEvents = 0;
      let clicks = 0;
      let views = 0;

      sessions.forEach(s => {
        totalEvents += s.eventCount;
        clicks += (s.clickCount || 0);
        views += (s.viewCount || 0);
      });

      setStats({
        sessionsCount: sessions.length,
        eventsCount: totalEvents,
        clickCount: clicks,
        viewCount: views
      });
      setDbStatus("connected");
    } catch (error) {
      console.error("Failed to fetch global stats:", error);
      setDbStatus("disconnected");
    }
  }

  useEffect(() => {
    fetchGlobalStats();
    // Poll stats every 5 seconds to keep it live
    const interval = setInterval(fetchGlobalStats, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-12">
      {/* Decorative Blur Background Components */}
      <div className="fixed top-0 left-1/4 w-[500px] height-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-0 right-1/4 w-[600px] height-[600px] bg-pink-500/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0f172a]/70 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                CF
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-200 via-slate-100 to-indigo-100 bg-clip-text text-transparent">
                CausalFunnel Analytics Dashboard
              </h1>
            </div>
            <p className="text-slate-400 text-xs mt-1">
              Real-time user session journey flows and click-density heatmap visualizations
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="text-xs text-slate-400 font-medium">Database Status:</span>
            {dbStatus === "connected" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Connected
              </span>
            )}
            {dbStatus === "connecting" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                Connecting
              </span>
            )}
            {dbStatus === "disconnected" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400"></span>
                Disconnected
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8 relative z-10">
        {/* KPI stats section */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#111827]/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl hover:border-indigo-500/30 transition-all duration-300">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sessions</p>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.sessionsCount}</p>
            <div className="text-[10px] text-indigo-400 font-medium mt-1">Unique user identifiers</div>
          </div>
          <div className="bg-[#111827]/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl hover:border-indigo-500/30 transition-all duration-300">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Telemetry Events</p>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.eventsCount}</p>
            <div className="text-[10px] text-pink-400 font-medium mt-1">Page views & interactions</div>
          </div>
          <div className="bg-[#111827]/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl hover:border-indigo-500/30 transition-all duration-300">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Page Views</p>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.viewCount}</p>
            <div className="text-[10px] text-emerald-400 font-medium mt-1">Load triggers recorded</div>
          </div>
          <div className="bg-[#111827]/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl hover:border-indigo-500/30 transition-all duration-300">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coordinates Clicked</p>
            <p className="text-3xl font-extrabold text-white mt-2">{stats.clickCount}</p>
            <div className="text-[10px] text-sky-400 font-medium mt-1">Viewport coordinates stored</div>
          </div>
        </section>

        {/* Tab Selection */}
        <div className="flex bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 max-w-[280px] mb-8">
          <button
            onClick={() => setActiveTab("sessions")}
            className={`flex-1 text-center py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
              activeTab === "sessions"
                ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Sessions
          </button>
          <button
            onClick={() => setActiveTab("heatmap")}
            className={`flex-1 text-center py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 ${
              activeTab === "heatmap"
                ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Heatmap
          </button>
        </div>

        {/* View Layout Renderer */}
        <div className="transition-all duration-300">
          {activeTab === "sessions" ? <Sessions /> : <Heatmap />}
        </div>
      </main>
    </div>
  );
}

export default App;
