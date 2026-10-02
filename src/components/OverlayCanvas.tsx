import React, { useRef, useEffect, useState } from 'react';
import { AnalysisResult, OverlayMode, Colormap } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Crosshair, AlertCircle } from 'lucide-react';

interface OverlayCanvasProps {
  imageUrl: string;
  analysis: AnalysisResult | null;
  overlayMode: OverlayMode;
  colormap: Colormap;
  opacity: number; // 0 to 100
  isDarkMode: boolean;
}

export const OverlayCanvas: React.FC<OverlayCanvasProps> = ({
  imageUrl,
  analysis,
  overlayMode,
  colormap,
  opacity,
  isDarkMode
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredZone, setHoveredZone] = useState<{ name: string; severity: string; reduction: number; x: number; y: number } | null>(null);
  const [splitPos, setSplitPos] = useState<number>(50); // percentage for split view

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!imageUrl) {
      canvas.width = 600;
      canvas.height = 600;
      ctx.clearRect(0, 0, 600, 600);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 600, 600);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No X-ray scan image loaded', 300, 290);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText('Upload or choose a scan to render overlay', 300, 315);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = () => {
      // Set canvas dimension
      canvas.width = 600;
      canvas.height = 600;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();

      // Apply zoom & pan transformations
      ctx.translate(canvas.width / 2 + pan.x, canvas.height / 2 + pan.y);
      ctx.scale(zoom, zoom);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);

      // Draw base image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // If Raw mode, stop drawing overlays
      if (overlayMode === 'raw' || opacity === 0 || !analysis) {
        ctx.restore();
        return;
      }

      const alpha = opacity / 100;

      // Handle Split View clipping
      if (overlayMode === 'split') {
        const splitX = (canvas.width * splitPos) / 100;
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, canvas.width - splitX, canvas.height);
        ctx.clip();
      }

      // Draw Heatmap Overlay
      if (overlayMode === 'heatmap' || overlayMode === 'split') {
        analysis.densityZones.forEach(zone => {
          const cx = (zone.x / 100) * canvas.width;
          const cy = (zone.y / 100) * canvas.height;
          const r = (zone.radius / 100) * canvas.width;

          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);

          if (colormap === 'thermal' || colormap === 'jet') {
            if (zone.severity === 'severe') {
              grad.addColorStop(0, `rgba(239, 68, 68, ${0.85 * alpha})`);
              grad.addColorStop(0.6, `rgba(245, 158, 11, ${0.5 * alpha})`);
              grad.addColorStop(1, `rgba(59, 130, 246, 0)`);
            } else if (zone.severity === 'moderate') {
              grad.addColorStop(0, `rgba(245, 158, 11, ${0.8 * alpha})`);
              grad.addColorStop(0.7, `rgba(234, 179, 8, ${0.4 * alpha})`);
              grad.addColorStop(1, `rgba(59, 130, 246, 0)`);
            } else {
              grad.addColorStop(0, `rgba(59, 130, 246, ${0.7 * alpha})`);
              grad.addColorStop(1, `rgba(16, 185, 129, 0)`);
            }
          } else if (colormap === 'plasma') {
            grad.addColorStop(0, `rgba(236, 72, 153, ${0.85 * alpha})`);
            grad.addColorStop(0.5, `rgba(168, 85, 247, ${0.6 * alpha})`);
            grad.addColorStop(1, `rgba(30, 58, 138, 0)`);
          } else { // Viridis / default
            grad.addColorStop(0, `rgba(234, 179, 8, ${0.85 * alpha})`);
            grad.addColorStop(0.5, `rgba(16, 185, 129, ${0.6 * alpha})`);
            grad.addColorStop(1, `rgba(15, 23, 42, 0)`);
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();

          // Zone Boundary ring
          ctx.strokeStyle = zone.severity === 'severe' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(245, 158, 11, 0.9)';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Zone text label
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px sans-serif';
          ctx.shadowColor = 'black';
          ctx.shadowBlur = 4;
          ctx.fillText(`${zone.name} (-${zone.densityReductionPct}%)`, cx - 40, cy - r - 8);
          ctx.shadowBlur = 0;
        });
      }

      // Draw Trabecular Wireframe Mesh Overlay
      if (overlayMode === 'contour') {
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.7 * alpha})`;
        ctx.lineWidth = 1.2;
        const step = 25;
        for (let x = 0; x < canvas.width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          for (let y = 0; y < canvas.height; y += step) {
            const shift = Math.sin((x + y) * 0.05) * 8;
            ctx.lineTo(x + shift, y);
          }
          ctx.stroke();
        }

        // Draw Cortical Thickness Bounding Boxes
        analysis.densityZones.forEach(zone => {
          const cx = (zone.x / 100) * canvas.width;
          const cy = (zone.y / 100) * canvas.height;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - 30, cy - 30, 60, 60);

          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`DEFICIT: -${zone.densityReductionPct}%`, cx - 35, cy - 36);
        });
      }

      if (overlayMode === 'split') {
        ctx.restore(); // Restore clipping
        // Draw split divider line
        const splitX = (canvas.width * splitPos) / 100;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, canvas.height);
        ctx.stroke();
      }

      ctx.restore();
    };
  }, [imageUrl, analysis, overlayMode, colormap, opacity, zoom, pan, splitPos]);

  // Handle Mouse Move and Touch for Hover Tooltips over density zones
  const handleInspectPoint = (clientX: number, clientY: number) => {
    if (!analysis || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    // Convert mouse/touch to canvas scale
    const scale = 600 / rect.width;
    const cx = mx * scale;
    const cy = my * scale;

    let found = false;
    analysis.densityZones.forEach(zone => {
      const zx = (zone.x / 100) * 600;
      const zy = (zone.y / 100) * 600;
      const dist = Math.hypot(cx - zx, cy - zy);

      if (dist <= (zone.radius / 100) * 600) {
        setHoveredZone({
          name: zone.name,
          severity: zone.severity,
          reduction: zone.densityReductionPct,
          x: mx,
          y: my
        });
        found = true;
      }
    });

    if (!found) setHoveredZone(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    handleInspectPoint(e.clientX, e.clientY);
  };

  const handleTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      handleInspectPoint(touch.clientX, touch.clientY);
    }
  };

  return (
    <div className="relative rounded-3xl border border-gray-100 bg-white overflow-hidden flex flex-col items-center justify-center p-6 shadow-sm transition-all">
      {/* Canvas Header & View Mode Controls Bar */}
      <div className="w-full flex items-center justify-between mb-4 text-xs px-1">
        <div className="flex items-center space-x-2">
          <span className="bg-blue-50 px-3 py-1 rounded-xl text-[10px] border border-blue-200 text-[#2E65F3] font-mono font-bold uppercase tracking-wider">
            VIEW: {overlayMode.toUpperCase()} OVERLAY
          </span>
          {overlayMode === 'split' && (
            <span className="text-gray-500 text-[10px] hidden sm:inline-block">
              Side-by-Side Comparison Active
            </span>
          )}
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setZoom(prev => Math.min(prev + 0.25, 2.5))}
            className="p-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5 text-[#2E65F3]" />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(prev - 0.25, 0.75))}
            className="p-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5 text-[#2E65F3]" />
          </button>
          <button
            onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
            className="p-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
            title="Reset View"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Main HTML5 Canvas Container */}
      <div className="relative cursor-crosshair w-full max-w-[560px] aspect-square flex items-center justify-center group">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredZone(null)}
          onTouchStart={handleTouch}
          onTouchMove={handleTouch}
          onTouchEnd={() => setHoveredZone(null)}
          className="rounded-2xl border border-gray-900 shadow-xl w-full h-full object-contain bg-black touch-none"
        />

        {/* Floating AI Status Indicator */}
        <div className="absolute bottom-4 right-4 space-y-2 pointer-events-none">
          <div className="flex items-center space-x-2.5 bg-black/80 p-2.5 px-3.5 rounded-lg border border-[#333] backdrop-blur shadow-xl">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            <div className="text-[11px] font-semibold text-white tracking-wide">
              {analysis && analysis.densityZones.length > 0
                ? `Region of Concern: ${analysis.densityZones[0].name}`
                : 'Scanned Region: Normal Density'}
            </div>
          </div>
        </div>

        {/* Hover Tooltip Card */}
        {hoveredZone && (
          <div
            className="absolute z-20 pointer-events-none bg-[#0a0a0a]/95 text-white p-3 rounded-xl border border-[#333] shadow-2xl text-xs space-y-1 transform -translate-x-1/2 -translate-y-full mb-3 backdrop-blur-md"
            style={{ left: `${hoveredZone.x}px`, top: `${hoveredZone.y}px` }}
          >
            <div className="flex items-center space-x-1.5 font-bold text-blue-400 font-mono">
              <Crosshair className="w-3.5 h-3.5" />
              <span>{hoveredZone.name}</span>
            </div>
            <p className="text-gray-400">
              Severity: <span className="font-semibold capitalize text-amber-400">{hoveredZone.severity}</span>
            </p>
            <p className="text-gray-400">
              Bone Mineral Deficit: <span className="font-mono text-red-400 font-bold">-{hoveredZone.reduction}%</span>
            </p>
          </div>
        )}
      </div>

      {/* Split View Position Slider */}
      {overlayMode === 'split' && (
        <div className="w-full max-w-md mt-4 space-y-1">
          <div className="flex justify-between text-[11px] text-gray-500 font-mono">
            <span>📷 Raw Scan (0%)</span>
            <span>🔥 Overlaid Heatmap (100%)</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={splitPos}
            onChange={(e) => setSplitPos(Number(e.target.value))}
            className="w-full h-2 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      )}

      {/* Legend Footer */}
      {analysis && analysis.densityZones.length > 0 && (
        <div className="w-full flex flex-wrap items-center justify-center gap-4 mt-4 pt-3 border-t border-[#1a1a1a] text-xs text-gray-400">
          <span className="font-semibold text-gray-300 flex items-center gap-1 text-[11px]">
            <AlertCircle className="w-3.5 h-3.5 text-blue-400" /> DENSITY LOSS SPECTRUM:
          </span>
          <span className="flex items-center space-x-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
            <span>Severe Deficit (&gt;30%)</span>
          </span>
          <span className="flex items-center space-x-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.8)]" />
            <span>Moderate Deficit (15-30%)</span>
          </span>
          <span className="flex items-center space-x-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            <span>Preserved Bone Density</span>
          </span>
        </div>
      )}
    </div>
  );
};
