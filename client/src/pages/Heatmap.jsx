import { useEffect, useState } from "react";
import api from "../api";
import HeatmapView from "../components/HeatmapView";

function Heatmap() {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState("");
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function loadPages() {
    setError(null);
    try {
      const response = await api.get("/pages");
      setPages(response.data);

      if (response.data.length > 0) {
        setSelectedPage(response.data[0]);
      }
    } catch (err) {
      console.error("Failed to load page listings:", err);
      setError("Failed to retrieve tracked pages from the backend API. Please make sure the Express backend server is running at http://localhost:5000 and connected to MongoDB.");
    }
  }

  async function loadHeatmap(pageUrl) {
    if (!pageUrl) return;
    setLoading(true);
    try {
      const response = await api.get("/heatmap", {
        params: { url: pageUrl }
      });
      setClicks(response.data);
    } catch (err) {
      console.error("Failed to load heatmap clicks:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPages();
  }, []);

  useEffect(() => {
    loadHeatmap(selectedPage);
  }, [selectedPage]);

  if (error) {
    return (
      <div className="bg-[#0f172a]/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-8 text-center max-w-xl mx-auto backdrop-blur-md shadow-xl my-4">
          <span className="text-4xl block mb-3">⚠️</span>
          <h3 className="text-lg font-bold text-rose-400 mb-2">Backend Connection Failed</h3>
          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            {error}
          </p>
          <button
            onClick={() => loadPages()}
            className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition shadow-lg shadow-rose-600/25"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-[#0f172a]/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white">Click Density Heatmap</h2>
          <p className="text-xs text-slate-400">
            Select an active URL endpoint below to plot absolute click coordinates
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">Filter Page:</span>
          <select
            value={selectedPage}
            onChange={(event) => setSelectedPage(event.target.value)}
            className="border border-slate-800 bg-slate-900 rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition duration-150 min-w-[200px]"
          >
            {pages.length === 0 ? (
              <option value="">No pages tracked yet</option>
            ) : (
              pages.map((page) => (
                <option key={page} value={page}>
                  {page}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm font-medium">Loading click coordinates...</p>
        </div>
      ) : selectedPage ? (
        <HeatmapView clicks={clicks} pageUrl={selectedPage} />
      ) : (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
          <span className="text-3xl block mb-2 font-emoji">🗺️</span>
          <p className="text-sm text-slate-400 font-semibold">No tracked pages available</p>
          <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto">
            Telemetry is empty. Visit the demo e-commerce storefront page in your browser and click on elements to populate data.
          </p>
        </div>
      )}
    </section>
  );
}

export default Heatmap;
