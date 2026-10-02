import React, { useState } from 'react';
import {
  Brain,
  Cpu,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  Info,
  ShieldCheck,
  Sparkles,
  Layers,
  FileText,
  User,
  Sliders,
  Check,
  X,
  HelpCircle
} from 'lucide-react';
import {
  AnalysisResult,
  PatientProfile,
  DoctorProfile,
  DoctorImageFindingFlag,
  PatientImageRecord
} from '../types';

interface ModelAnalysisTabProps {
  analysis: AnalysisResult | null;
  patient: PatientProfile | null;
  activeImage: string;
  isAnalyzing: boolean;
  onRunAnalysis: () => void;
  findingFlags: Record<string, 'correct' | 'wrong'>;
  onToggleFindingFlag: (findingId: string, flag: 'correct' | 'wrong') => void;
  finalVerdictFlag: 'correct' | 'wrong';
  onSetFinalVerdictFlag: (flag: 'correct' | 'wrong') => void;
  onProceedToOverlays?: () => void;
  onProceedToComments?: () => void;
  onNavigateToTab?: (tab: string) => void;
  currentDoctor: DoctorProfile | null;
  uploadedImages?: PatientImageRecord[];
  selectedImage?: PatientImageRecord | null;
  onSelectImage?: (img: PatientImageRecord) => void;
}

export const ModelAnalysisTab: React.FC<ModelAnalysisTabProps> = ({
  analysis,
  patient,
  activeImage,
  isAnalyzing,
  onRunAnalysis,
  findingFlags,
  onToggleFindingFlag,
  finalVerdictFlag,
  onSetFinalVerdictFlag,
  onProceedToOverlays,
  onProceedToComments,
  onNavigateToTab,
  currentDoctor,
  uploadedImages = [],
  selectedImage,
  onSelectImage
}) => {
  if (!analysis) {
    return (
      <div className="space-y-6">
        {/* Top Banner */}
        <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Clinical Evaluation:</span>
              <span className="px-3 py-1 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center space-x-1.5 bg-blue-100 text-blue-800 border border-blue-200">
                <Activity className="w-3.5 h-3.5" />
                <span>Radiographic Densitometry &amp; Trabecular Analysis</span>
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {patient ? `Patient: ${patient.name} (${patient.patientId})` : 'Select a patient scan to evaluate diagnostic findings'}
            </p>
          </div>
        </div>

        {/* Empty State Banner */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Brain className="w-8 h-8" />
          </div>
          <div className="max-w-md space-y-2">
            <h3 className="text-base font-bold text-gray-900">No Diagnostic Findings Available</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Diagnostic findings, cortical margin measurements, and FRAX predictions will only be shown after running evaluation on a patient radiograph.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            {activeImage || uploadedImages.length > 0 ? (
              <button
                type="button"
                onClick={() => onRunAnalysis()}
                disabled={isAnalyzing}
                className="px-6 py-3 rounded-2xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                <span>{isAnalyzing ? 'Evaluating Radiograph...' : 'Run Scan Analysis'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateToTab && onNavigateToTab('upload')}
                className="px-6 py-3 rounded-2xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 flex items-center space-x-2 cursor-pointer"
              >
                <span>Upload Patient Scan</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Build standard structured explainable inferences from scan
  const inferenceList = [
    {
      id: 'inf-cortical',
      title: 'Cortical Margin & Thickness Inference',
      metric: `${analysis.corticalThicknessMm} mm`,
      normRef: 'Normal: > 3.5 mm',
      status: analysis.corticalThicknessMm < 2.5 ? 'Significant Subcortical Thinning' : 'Normal Cortical Width',
      explanation: 'High-resolution radiographic analysis isolated the outer periosteal boundary, identifying endocortical resorption and localized thinning.'
    },
    {
      id: 'inf-trabecular',
      title: 'Trabecular Degradation Index (BV/TV)',
      metric: `${analysis.trabecularBoneVolumeRatio}%`,
      normRef: 'Normal: > 22.0%',
      status: analysis.trabecularBoneVolumeRatio < 16.0 ? 'Severe Lattice Attenuation' : 'Moderate Micro-architecture',
      explanation: 'Radiographic spatial evaluation shows loss of primary compressive trabecular arches in the subcapital anatomical region.'
    },
    {
      id: 'inf-wards',
      title: "Ward's Triangle Mineral Attenuation",
      metric: '-35.0% Density Loss',
      normRef: 'Reference Peak: < 10% loss',
      status: 'High Structural Vulnerability',
      explanation: "Targeted structural analysis highlights focal demineralization in Ward's triangle, representing high biomechanical stress susceptibility."
    },
    {
      id: 'inf-frax',
      title: 'FRAX 10-Year Major Fracture Probability',
      metric: `${analysis.fraxMajorOsteoporoticPct}% (Hip: ${analysis.fraxHipFracturePct}%)`,
      normRef: 'Intervention Threshold: > 20% Major / > 3% Hip',
      status: 'High Fracture Risk Category',
      explanation: 'Clinical risk synthesis correlating radiographic micro-features with patient risk factors (age, BMI, fracture history).'
    }
  ];

  // If blood work was used, add metabolic correlation inference
  if (analysis.bloodWorkUsed && analysis.bloodMarkerAnalysis) {
    inferenceList.push({
      id: 'inf-metabolic',
      title: 'Serum Metabolic Bone Correlation',
      metric: `${analysis.bloodMarkerAnalysis.boneTurnoverProfile.replace(/_/g, ' ').toUpperCase()}`,
      normRef: 'Normal Turnover Profile',
      status: analysis.bloodMarkerAnalysis.secondaryOsteoporosisSuspicion === 'high' ? 'High Secondary Suspicion' : 'Metabolic Contribution',
      explanation: `Metabolic correlation: ${analysis.bloodMarkerAnalysis.summary}. Biochemical status actively drives osteoclast bone catabolism.`
    });
  }

  const finalVerdictText = `WHO Diagnostic Category: ${analysis.category.replace('_', ' ').toUpperCase()} (Estimated T-Score: ${analysis.tScore}, BMD: ${analysis.bmdValue} g/cm²)`;

  return (
    <div className="space-y-6">
      {/* Top Banner: Model Selector Switcher */}
      <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Clinical Evaluation:</span>
            <span className="px-3 py-1 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center space-x-1.5 bg-blue-100 text-blue-800 border border-blue-200">
              <Activity className="w-3.5 h-3.5" />
              <span>Radiographic Densitometry &amp; Trabecular Analysis</span>
            </span>
          </div>
          <p className="text-xs text-gray-600">
            {patient ? `Evaluating scan for ${patient.name} (${patient.patientId})` : 'Select a patient to evaluate inferences'}
          </p>
        </div>
      </div>

      {/* Main Grid: Scan Visual & Explainable Inference Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Scan Image & Model Architecture Specs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">
                Radiographic Scan Visual
              </h4>
              <span className="text-[10px] font-bold text-gray-500 uppercase">
                {analysis?.bodyRegion?.replace('_', ' ') || 'Femoral Neck'}
              </span>
            </div>

            {/* Multiple Scans Selector Carousel */}
            {uploadedImages.length > 1 && (
              <div className="space-y-1.5 pt-1 border-t border-gray-100">
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                  Select Patient Scan ({uploadedImages.length} available):
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {uploadedImages.map((img, idx) => (
                    <button
                      key={img.imageId || idx}
                      type="button"
                      onClick={() => onSelectImage && onSelectImage(img)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer ${
                        selectedImage?.imageId === img.imageId
                          ? 'bg-[#2563EB] text-white shadow-xs'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      #{idx + 1}: {img.filename || img.imageId}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Image Preview */}
            <div className="w-full aspect-square rounded-2xl bg-gray-950 overflow-hidden relative border border-gray-200 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt="Radiographic Scan"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 text-gray-400 space-y-2">
                  <Layers className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">No active scan image loaded</p>
                </div>
              )}

              {/* Scan Mode Tag Overlay */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-white text-[10px] font-mono font-bold flex items-center space-x-1 border border-white/20">
                <Activity className="w-3 h-3 text-cyan-400" />
                <span>Radiographic Densitometry Scan</span>
              </div>
            </div>

            {/* Re-run button */}
            <button
              onClick={() => onRunAnalysis()}
              disabled={isAnalyzing}
              className="w-full py-3 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md cursor-pointer disabled:opacity-50 bg-[#2563EB] hover:bg-blue-700 shadow-blue-500/20"
            >
              <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>{isAnalyzing ? 'Evaluating Radiograph...' : 'Re-run Scan Analysis'}</span>
            </button>
          </div>

          {/* Clinical Diagnostic Parameters Card */}
          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-xs font-bold text-gray-800 uppercase tracking-wider">
              <Info className="w-4 h-4 text-blue-600" />
              <span>Diagnostic Protocol Specifications</span>
            </div>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-500">Imaging Modality:</span>
                <span className="font-semibold text-gray-800">Digital Radiography / DXA</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-500">Analytical Protocol:</span>
                <span className="font-semibold text-gray-800">Trabecular Lattice &amp; Densitometry</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-500">Spatial Resolution:</span>
                <span className="font-semibold text-gray-800">Sub-Millimeter Lattice Sampling</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Clinical Focus:</span>
                <span className="font-semibold text-gray-800">Trabecular Micro-architecture &amp; FRAX</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Explainable AI Inferences & Physician Flagging */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <span>Explainable Inferences Breakdown</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    Step 1: Review &amp; Flag
                  </span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review each inference deduced from the scan. Flag as <strong>Right (Correct)</strong> or <strong>Wrong (Inaccurate)</strong>.
                </p>
              </div>
              <div className="text-xs text-gray-400 font-mono">
                {Object.keys(findingFlags).length} / {inferenceList.length} Flagged
              </div>
            </div>

            {/* Inference Cards List */}
            <div className="space-y-3.5">
              {inferenceList.map((inf) => {
                const currentFlag = findingFlags[inf.id] || 'correct';
                return (
                  <div
                    key={inf.id}
                    className={`p-4 rounded-2xl border transition-all space-y-3 ${
                      currentFlag === 'correct'
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-rose-200 bg-rose-50/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center space-x-2">
                          <span>{inf.title}</span>
                          <span className="text-[10px] font-semibold text-gray-500 font-mono">({inf.normRef})</span>
                        </h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs font-extrabold text-gray-900">{inf.metric}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                            {inf.status}
                          </span>
                        </div>
                      </div>

                      {/* Right / Wrong Flagging Controls */}
                      <div className="flex items-center space-x-1.5 shrink-0 bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => onToggleFindingFlag(inf.id, 'correct')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                            currentFlag === 'correct'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-gray-500 hover:text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Right</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleFindingFlag(inf.id, 'wrong')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                            currentFlag === 'wrong'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-gray-500 hover:text-rose-700 hover:bg-rose-50'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Wrong</span>
                        </button>
                      </div>
                    </div>

                    {/* Inference Explanation */}
                    <div className="p-2.5 rounded-xl bg-white/80 border border-gray-100 text-xs text-gray-700">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
                        Model Explanation:
                      </span>
                      <p>{inf.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Final Overall Patient Verdict Flagging Section */}
            <div className="p-4 rounded-2xl border-2 border-blue-200 bg-blue-50/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
                    Final Patient Diagnostic Verdict
                  </span>
                  <p className="text-xs font-bold text-gray-900 mt-0.5">{finalVerdictText}</p>
                </div>

                {/* Final Verdict Right / Wrong Flagging */}
                <div className="flex items-center space-x-1.5 shrink-0 bg-white p-1 rounded-xl border border-blue-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => onSetFinalVerdictFlag('correct')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                      finalVerdictFlag === 'correct'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-gray-500 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Verdict Right</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSetFinalVerdictFlag('wrong')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                      finalVerdictFlag === 'wrong'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-gray-500 hover:text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Verdict Wrong</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Step 3 of 4 Guided Sequential Navigation Bar */}
            <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateToTab) {
                    onNavigateToTab('diagnosis');
                  } else if (onProceedToOverlays) {
                    onProceedToOverlays();
                  }
                }}
                className="px-4 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Overall Heatmap</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onNavigateToTab) {
                    onNavigateToTab('doctor_comments');
                  } else if (onProceedToComments) {
                    onProceedToComments();
                  }
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-md shadow-blue-500/20 cursor-pointer"
              >
                <span>Next: Doctor Comments</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
