import { useState } from "react";

function HeatmapView({ clicks, pageUrl }) {
  const [dotOpacity, setDotOpacity] = useState(0.8);
  const [dotSize, setDotSize] = useState(16); // in pixels
  const [showMockup, setShowMockup] = useState(true);

  // Filter clicks specifically for coordinate tracking
  const validClicks = clicks.filter(c => typeof c.x === 'number' && typeof c.y === 'number');

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400">
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 font-medium">
            <span>Dot Size:</span>
            <input
              type="range"
              min="8"
              max="32"
              value={dotSize}
              onChange={(e) => setDotSize(Number(e.target.value))}
              className="accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer w-24"
            />
            <span className="font-mono text-slate-300 w-8">{dotSize}px</span>
          </label>

          <label className="flex items-center gap-2 font-medium">
            <span>Opacity:</span>
            <input
              type="range"
              min="0.2"
              max="1.0"
              step="0.1"
              value={dotOpacity}
              onChange={(e) => setDotOpacity(Number(e.target.value))}
              className="accent-indigo-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer w-24"
            />
            <span className="font-mono text-slate-300 w-10">{(dotOpacity * 100).toFixed(0)}%</span>
          </label>
        </div>

        <label className="flex items-center gap-2 font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={showMockup}
            onChange={(e) => setShowMockup(e.target.checked)}
            className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 h-4 w-4"
          />
          <span>Show Page Visual Mockup Overlay</span>
        </label>
      </div>

      {/* Simulated Browser Viewport Shell */}
      <div className="border border-slate-800 rounded-2xl overflow-hidden shadow-2xl bg-[#030712] relative">
        
        {/* Browser Top Navigation Bar */}
        <div className="bg-[#0f172a] border-b border-slate-800/80 px-4 py-3 flex items-center gap-4">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 block"></span>
          </div>

          <div className="flex-1 bg-slate-950/80 border border-slate-800 rounded-lg py-1 px-3 text-slate-400 text-xs font-mono truncate flex items-center gap-2">
            <span className="text-slate-600 select-none">https://</span>
            <span>localhost:8080/{pageUrl}</span>
          </div>
        </div>

        {/* Viewport Simulated Canvas Area */}
        <div 
          className="relative overflow-hidden w-full aspect-[16/9] transition-all duration-300"
          style={{ minHeight: "450px" }}
        >
          {/* Mocked Page Content (Displays matching visual elements for index.html) */}
          {showMockup && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 p-6 bg-slate-950">
              
              {/* Radial background glows replicate */}
              <div className="absolute top-[10%] left-[20%] w-[160px] h-[160px] bg-indigo-500/10 rounded-full blur-[60px]" />
              <div className="absolute bottom-[10%] right-[20%] w-[200px] h-[200px] bg-pink-500/10 rounded-full blur-[80px]" />

              {/* Glass Card replica */}
              <div className="bg-[#1e293b]/40 border border-white/5 rounded-2xl p-6 max-w-[420px] w-full text-center shadow-lg backdrop-blur-md">
                <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                  E-Commerce Sandbox
                </span>
                
                <h3 className="text-md font-bold mt-3 mb-1 text-slate-200">Demo Storefront</h3>
                <p className="text-[10px] text-slate-500 leading-normal mb-4">
                  Interactive items used to test views and clicks.
                </p>

                <div className="bg-[#0f172a]/50 border border-white/5 rounded-xl p-3 mb-4">
                  <div className="text-xs font-semibold text-slate-300">Quantum Dynamic Headset v2</div>
                  <div className="text-sm font-extrabold text-pink-300 mt-1">$299.00</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-400">
                  <div className="border border-white/5 p-2 rounded-lg bg-slate-900/30">View Product</div>
                  <div className="bg-indigo-600/90 text-white p-2 rounded-lg">Add to Cart</div>
                  <div className="bg-pink-600/90 text-white p-2 rounded-lg">Buy Now</div>
                  <div className="bg-emerald-600/90 text-white p-2 rounded-lg font-bold">Subscribe</div>
                </div>
              </div>
            </div>
          )}

          {/* Fallback indicator grid lines when mockup is hidden */}
          {!showMockup && (
            <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 pointer-events-none opacity-20">
              {Array.from({ length: 72 }).map((_, i) => (
                <div key={i} className="border border-slate-800"></div>
              ))}
            </div>
          )}

          {/* Coordinate Overlay Bubble Plots */}
          {validClicks.map((click) => {
            const normalizedX = click.viewportWidth ? (click.x / click.viewportWidth) * 100 : 0;
            const normalizedY = click.viewportHeight ? (click.y / click.viewportHeight) * 100 : 0;

            return (
              <div
                key={click._id}
                title={`Click Coordinates: x=${click.x}, y=${click.y}\nViewport: ${click.viewportWidth}x${click.viewportHeight}\nTime: ${new Date(click.timestamp).toLocaleTimeString()}`}
                className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-40 transition-transform duration-150 hover:scale-150"
                style={{
                  left: `${normalizedX}%`,
                  top: `${normalizedY}%`,
                  width: `${dotSize}px`,
                  height: `${dotSize}px`,
                  opacity: dotOpacity,
                  background: "radial-gradient(circle, rgba(236,72,153,1) 0%, rgba(239,68,68,0.7) 40%, rgba(249,115,22,0.2) 100%)",
                  boxShadow: "0 0 10px rgba(236, 72, 153, 0.6), inset 0 0 4px rgba(255, 255, 255, 0.8)",
                }}
              />
            );
          })}

          {validClicks.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-950/80">
              <div className="text-center p-6 border border-slate-800 rounded-xl bg-slate-900/40 backdrop-blur-md">
                <span className="text-xl block mb-2 font-emoji">📉</span>
                <p className="text-xs text-slate-400 font-semibold">No click coordinate records found for this page</p>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[220px] mx-auto">
                  Make sure you are selecting the page where clicks were registered inside the demo sandbox.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Plot mapping based on viewport aspect scales</span>
        <span className="font-mono text-slate-400 bg-slate-900/60 border border-slate-800 px-3 py-1 rounded-lg">
          Total Mapped Coordinates: <strong className="text-indigo-400 font-bold">{validClicks.length}</strong>
        </span>
      </div>
    </div>
  );
}

export default HeatmapView;
