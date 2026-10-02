import React from 'react';
import {
  AnalysisResult,
  BodyRegion,
  OverlayMode,
  Colormap,
  PatientProfile,
  PatientImageRecord,
  PatientXrayScan,
  DoctorProfile
} from '../types';
import { OverlayCanvas } from './OverlayCanvas';
import {
  Eye,
  Sparkles,
  Sliders,
  Layers,
  Palette,
  Activity,
  User,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  MessageSquare,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

interface HeatmapStudioTabProps {
  activeImage: string;
  activeAnalysis: AnalysisResult | null;
  activePatient: PatientProfile | null;
  patients: PatientProfile[];
  onSelectPatient: (patient: PatientProfile) => void;
  bodyRegion: BodyRegion;
  setBodyRegion: (region: BodyRegion) => void;
  overlayMode: OverlayMode;
  setOverlayMode: (mode: OverlayMode) => void;
  colormap: Colormap;
  setColormap: (map: Colormap) => void;
  opacity: number;
  setOpacity: (val: number) => void;
  sensitivity: number;
  setSensitivity: (val: number) => void;
  useBloodWork: boolean;
  setUseBloodWork: (val: boolean) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
  uploadedBatchImages: PatientImageRecord[];
  selectedImage: PatientImageRecord | null;
  onSelectImage: (img: PatientImageRecord) => void;
  sampleScans: { id: string; title: string; bodyRegion: BodyRegion }[];
  onLoadSample: (sampleId: string) => void;
  isDarkMode?: boolean;
  currentDoctor?: DoctorProfile | null;
  onNavigateToTab?: (tab: string) => void;
}

export const HeatmapStudioTab: React.FC<HeatmapStudioTabProps> = ({
  activeImage,
  activeAnalysis,
  activePatient,
  patients,
  onSelectPatient,
  bodyRegion,
  setBodyRegion,
  overlayMode,
  setOverlayMode,
  colormap,
  setColormap,
  opacity,
  setOpacity,
  sensitivity,
  setSensitivity,
  useBloodWork,
  setUseBloodWork,
  onRunAnalysis,
  isAnalyzing,
  uploadedBatchImages,
  selectedImage,
  onSelectImage,
  sampleScans,
  onLoadSample,
  isDarkMode = false,
  currentDoctor,
  onNavigateToTab
}) => {
  const regions: { id: BodyRegion; label: string; icon: string; desc: string }[] = [
    { id: 'femoral_neck', label: 'Femoral Neck', icon: '🦴', desc: 'Proximal femur cortical margin' },
    { id: 'lumbar_spine', label: 'Lumbar Spine (L1-L4)', icon: '🧍', desc: 'Vertebral trabecular core' },
    { id: 'distal_radius', label: 'Distal Radius', icon: '✋', desc: 'Wrist metaphyseal zone' },
    { id: 'total_hip', label: 'Dual / Total Hip', icon: '🩻', desc: 'Trochanteric & intertrochanteric' }
  ];

  const overlayModes: { id: OverlayMode; label: string; icon: string; desc: string }[] = [
    { id: 'heatmap', label: 'Density Heatmap', icon: '🔥', desc: 'Multi-color localized bone loss' },
    { id: 'contour', label: 'Trabecular Mesh', icon: '🌐', desc: 'Microstructural contour lattice' },
    { id: 'split', label: 'Side-by-Side Split', icon: '↔️', desc: 'Interactive comparison divider' },
    { id: 'raw', label: 'Raw Radiograph', icon: '📷', desc: 'Original unprocessed X-ray scan' }
  ];

  const colormaps: { id: Colormap; label: string; color: string }[] = [
    { id: 'jet', label: 'Jet / Thermal', color: 'from-blue-600 via-amber-400 to-red-600' },
    { id: 'plasma', label: 'Plasma', color: 'from-blue-900 via-purple-500 to-pink-500' },
    { id: 'viridis', label: 'Viridis', color: 'from-slate-900 via-emerald-500 to-yellow-400' }
  ];

  return (
    <div className="space-y-6">
      {/* Top Patient & Scan Quick Selector Header */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center space-x-2">
              <span>Heatmap Overlays &amp; Densitometry Studio</span>
            </h2>
            <p className="text-xs text-gray-400">
              Interactive pixel-level densitometric mapping and trabecular micro-architecture evaluation
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Patient Selector */}
          {patients.length > 0 && (
            <div className="flex items-center space-x-1.5 bg-[#F8FAFC] border border-gray-200 rounded-2xl px-3 py-1.5 text-xs">
              <User className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-500 font-bold uppercase text-[10px]">Patient:</span>
              <select
                value={activePatient?.patientId || ''}
                onChange={(e) => {
                  const target = patients.find(p => p.patientId === e.target.value);
                  if (target) onSelectPatient(target);
                }}
                className="bg-transparent font-bold text-gray-800 focus:outline-hidden cursor-pointer"
              >
                {patients.map(p => (
                  <option key={p.patientId} value={p.patientId}>
                    {p.name} ({p.patientId})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Run Analysis Action Button */}
          <button
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="px-4 py-2 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-blue-500/20 flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Analyzing Scan...' : 'Run Scan Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Control Panel: Scan Region & Visual Overlay Modes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. Scan Region Selection Card */}
        <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 font-mono">
                1. Scan Anatomical Region
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] font-bold">
              Active: {bodyRegion.replace('_', ' ').toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {regions.map(r => {
              const isSelected = bodyRegion === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setBodyRegion(r.id)}
                  className={`p-3 rounded-2xl text-left transition-all border cursor-pointer flex flex-col justify-between space-y-1.5 ${
                    isSelected
                      ? 'bg-blue-50/70 border-[#2563EB] text-[#2563EB] shadow-xs ring-1 ring-[#2563EB]/30'
                      : 'bg-[#F8FAFC] border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base">{r.icon}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold block">{r.label}</span>
                    <span className="text-[10px] text-gray-400 block line-clamp-1">{r.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Stored Patient Scans or Samples */}
          <div className="pt-2 border-t border-gray-100 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold block">
              Patient Scans &amp; Clinical Samples:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {uploadedBatchImages.map(img => (
                <button
                  key={img.imageId}
                  onClick={() => onSelectImage(img)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer ${
                    selectedImage?.imageId === img.imageId
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {img.filename || img.imageId}
                </button>
              ))}

              {sampleScans.slice(0, 3).map(sample => (
                <button
                  key={sample.id}
                  onClick={() => onLoadSample(sample.id)}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium bg-[#F8FAFC] border border-gray-200 text-gray-600 hover:bg-gray-100 shrink-0 cursor-pointer"
                >
                  Sample: {sample.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Visual Overlay Mode & Palette Controls Card */}
        <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-[#2563EB]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 font-mono">
                2. Visual Overlay Mode &amp; Rendering Controls
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              Rendering Engine Active
            </span>
          </div>

          {/* Overlay Mode Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {overlayModes.map(m => {
              const isSelected = overlayMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setOverlayMode(m.id)}
                  className={`p-2.5 rounded-2xl text-left transition-all border cursor-pointer flex flex-col justify-between space-y-1 ${
                    isSelected
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                      : 'bg-[#F8FAFC] border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm">{m.icon}</span>
                    {isSelected && <span className="text-[9px] font-mono font-bold bg-white/20 px-1 rounded">ON</span>}
                  </div>
                  <div>
                    <span className={`text-[11px] font-bold block ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                      {m.label}
                    </span>
                    <span className={`text-[9px] block line-clamp-1 ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                      {m.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sliders: Colormap, Opacity & Sensitivity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
            {/* Colormap Selector */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold block flex items-center space-x-1">
                <Palette className="w-3 h-3 text-[#2563EB]" />
                <span>Colormap Palette</span>
              </span>
              <div className="grid grid-cols-3 gap-1">
                {colormaps.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setColormap(c.id)}
                    className={`py-1.5 px-1 rounded-xl text-[10px] font-bold border transition-all text-center cursor-pointer ${
                      colormap === c.id
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] shadow-xs'
                        : 'border-gray-200 bg-[#F8FAFC] text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {c.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Opacity Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono text-gray-400 font-bold uppercase">
                <span>Overlay Opacity</span>
                <span className="text-[#2563EB] font-bold">{opacity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
              />
              <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                <span>0% (Raw)</span>
                <span>100% (Solid)</span>
              </div>
            </div>

            {/* Microstructural Deficit Sensitivity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono text-gray-400 font-bold uppercase">
                <span>Deficit Sensitivity</span>
                <span className="text-purple-600 font-bold">{(sensitivity / 50).toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="25"
                max="75"
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                <span>Conservative</span>
                <span>Aggressive</span>
              </div>
            </div>
          </div>

          {/* Blood Work Multi-Modal Toggle */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <div>
                <span className="font-bold text-gray-800 text-[11px]">Multi-Modal Blood Biomarkers:</span>
                <span className="text-gray-400 text-[10px] ml-1.5">Contextualize densitometry with serum CTX/P1NP &amp; Vitamin D</span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={useBloodWork}
                onChange={(e) => setUseBloodWork(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#2563EB]" />
            </label>
          </div>
        </div>

      </div>

      {/* Main Interactive Dual Canvas & Scan Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Active Scan Input & Quantitative Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl border border-gray-100 bg-white shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 font-mono">Active Scan Input</span>
              <span className="text-xs font-mono font-bold text-[#2563EB]">{activeImage ? (selectedImage?.imageId || 'Clinical Scan') : 'No Scan Loaded'}</span>
            </div>

            <div className="aspect-square bg-black rounded-2xl border border-gray-200 overflow-hidden shadow-inner flex items-center justify-center relative group">
              {activeImage ? (
                <>
                  <img src={activeImage} alt="Active Scan" className="w-full h-full object-contain" />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white">
                    Region: {bodyRegion.replace('_', ' ').toUpperCase()}
                  </div>
                </>
              ) : (
                <div className="p-6 text-center space-y-3 text-gray-400">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center text-gray-400 border border-white/15">
                    <Eye className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">No X-Ray Scan Loaded</p>
                    <p className="text-[11px] text-gray-400 mt-1 max-w-[200px] mx-auto">
                      Select a patient scan or clinical sample above to start evaluation.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Metrics preview if analyzed */}
            {activeAnalysis && activeImage && (
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-gray-200 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 uppercase text-[10px]">T-Score:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                    activeAnalysis.tScore <= -2.5 ? 'bg-red-100 text-red-700' :
                    activeAnalysis.tScore <= -1.0 ? 'bg-amber-100 text-amber-800' :
                    'bg-emerald-100 text-emerald-800'
                  }`}>
                    {activeAnalysis.tScore} SD ({activeAnalysis.category.replace('_', ' ').toUpperCase()})
                  </span>
                </div>
                <div className="flex justify-between items-center text-gray-700">
                  <span className="text-gray-500 uppercase text-[10px]">Measured BMD:</span>
                  <span className="font-bold text-[#2563EB]">{activeAnalysis.bmdValue} g/cm²</span>
                </div>
                <div className="flex justify-between items-center text-gray-700">
                  <span className="text-gray-500 uppercase text-[10px]">Cortical Thickness:</span>
                  <span className="font-bold text-purple-600">{activeAnalysis.corticalThicknessMm} mm</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive HTML5 Canvas Heatmap Overlay */}
        <div className="lg:col-span-7">
          {activeImage ? (
            <OverlayCanvas
              imageUrl={activeImage}
              analysis={activeAnalysis}
              overlayMode={overlayMode}
              colormap={colormap}
              opacity={opacity}
              isDarkMode={isDarkMode}
            />
          ) : (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center flex flex-col items-center justify-center min-h-[420px] space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="max-w-md">
                <h3 className="text-base font-bold text-gray-900">Awaiting Scan Radiograph</h3>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                  No specs or pixel overlays are displayed until an image is loaded. Select a stored patient scan or clinical sample above to generate densitometric heatmap and micro-architecture overlays.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      {onNavigateToTab && (
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs font-mono border border-blue-100">
              2/4
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Step 2: Overall Heatmap Reviewed</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">Visual Overlays</span>
              </div>
              <p className="text-[11px] text-gray-500">Proceed to review explainable inferences and apply doctor corrections.</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => onNavigateToTab('report')}
              className="px-4 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overall Diagnosis</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTab('inferences')}
              className="px-6 py-2.5 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-2 transition-all shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <span>Next: Doctor Correction</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
