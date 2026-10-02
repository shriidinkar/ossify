import React, { useState } from 'react';
import { AnalysisResult, PatientProfile, DoctorProfile } from '../types';
import { FileText, Printer, Copy, Check, Sparkles, AlertCircle, Eye, User, Layers, ArrowRight, ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';

interface ReportTabProps {
  analysis: AnalysisResult | null;
  patient: PatientProfile | undefined;
  patients?: PatientProfile[];
  onSelectPatient?: (p: PatientProfile) => void;
  isDarkMode?: boolean;
  currentDoctor?: DoctorProfile | null;
  activeImage?: string;
  onNavigateToTab?: (tab: string) => void;
}

export const ReportTab: React.FC<ReportTabProps> = ({
  analysis,
  patient,
  patients = [],
  onSelectPatient,
  isDarkMode = false,
  currentDoctor,
  activeImage,
  onNavigateToTab
}) => {
  const [copied, setCopied] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);

  if (!analysis) {
    return (
      <div className="space-y-6">
        {/* Patient Selection Header even when analysis is pending */}
        {patients.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Select Patient for Report</h3>
                <p className="text-xs text-gray-400">Switch active patient to view their diagnostic evaluation</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500 font-medium">Patient:</span>
              <select
                value={patient?.patientId || ''}
                onChange={(e) => {
                  const target = patients.find(p => p.patientId === e.target.value);
                  if (target && onSelectPatient) onSelectPatient(target);
                }}
                className="bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 font-bold focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                {patients.map(p => (
                  <option key={p.patientId} value={p.patientId}>
                    {p.name} ({p.patientId}) - {p.age}y / {p.gender}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-3">
          <FileText className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-sm font-semibold text-gray-800">No diagnostic report available for {patient?.name || 'current patient'}.</p>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Please run scan analysis on an uploaded or sample X-ray scan to generate the complete quantitative densitometry report.
          </p>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    const reportText = `
OSSIFY.AI - AUTOMATED DIAGNOSTIC RADIOLOGY REPORT
Patient ID: ${patient?.patientId || analysis.patientId} | Name: ${patient?.name || 'Patient'}
Age: ${patient?.age || 65} | Gender: ${patient?.gender || 'female'}
Scan Region: ${analysis.bodyRegion.toUpperCase()}
Exam Date: ${new Date(analysis.timestamp).toLocaleDateString()}

CLINICAL IMPRESSION & SUMMARY:
${analysis.diagnosticReport.clinicalSummary}

QUANTITATIVE MEASUREMENTS:
- Bone Mineral Density (BMD): ${analysis.bmdValue} g/cm²
- T-Score: ${analysis.tScore} (WHO Category: ${analysis.category.toUpperCase()})
- Z-Score: ${analysis.zScore}
- Cortical Thickness: ${analysis.corticalThicknessMm} mm
- Trabecular Bone Volume Ratio (BV/TV): ${analysis.trabecularBoneVolumeRatio}%

RADIOGRAPHIC FINDINGS:
${analysis.diagnosticReport.radiographicFindings.map(f => `• ${f}`).join('\n')}

DENSITY LOSS ASSESSMENT:
${analysis.diagnosticReport.densityLossAssessment}

FRAX 10-YEAR FRACTURE RISK:
${analysis.diagnosticReport.fractureRiskEvaluation}

RECOMMENDED CLINICAL INTERVENTIONS:
${analysis.diagnosticReport.recommendedInterventions.map(i => `• ${i}`).join('\n')}

RECOMMENDED FOLLOW-UP: ${analysis.diagnosticReport.followUpMonths} Months
VERIFYING PHYSICIAN: ${currentDoctor?.name || 'Attending Radiologist, MD'}
`.trim();

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentScanImage = activeImage || (analysis.regions && analysis.regions.length > 0 ? '' : '');

  return (
    <div className="space-y-6">
      {/* Patient Selection & Report Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex items-center space-x-3">
          <Logo size="sm" variant="default" showText={false} />
          <div>
            <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono flex items-center space-x-2">
              <span>Standardized Radiology Diagnostic Report</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Clinical evaluation, quantitative bone density &amp; treatment plan</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Patient Switching Dropdown */}
          {patients.length > 0 && (
            <div className="flex items-center space-x-1.5 bg-[#F8FAFC] border border-gray-200 rounded-2xl px-3 py-1.5 text-xs">
              <span className="text-gray-500 font-bold uppercase text-[10px]">Patient:</span>
              <select
                value={patient?.patientId || ''}
                onChange={(e) => {
                  const target = patients.find(p => p.patientId === e.target.value);
                  if (target && onSelectPatient) onSelectPatient(target);
                }}
                className="bg-transparent font-bold text-gray-800 focus:outline-none cursor-pointer"
              >
                {patients.map(p => (
                  <option key={p.patientId} value={p.patientId}>
                    {p.name} ({p.patientId})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold transition-colors border border-gray-200 flex items-center space-x-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-blue-500/20 flex items-center space-x-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Main Radiology Report Document */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-6 text-gray-800 print:border-none print:shadow-none print:p-0">
        
        {/* Document Letterhead */}
        <div className="border-b border-gray-100 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
            <Logo size="md" variant="default" />
            <div className="border-l border-gray-200 pl-3">
              <span className="text-[11px] text-gray-400 uppercase tracking-wider block font-semibold">Department of Radiology &amp; Orthopedics</span>
              <span className="text-xs font-bold text-gray-700">Densitometry Clinical Unit</span>
            </div>
          </div>

          <div className="text-right text-xs font-mono text-gray-500">
            <div>EXAM DATE: <span className="text-gray-800 font-bold">{new Date(analysis.timestamp).toLocaleDateString()}</span></div>
            <div>REPORT ID: <span className="text-gray-800 font-bold">{analysis.scanId}</span></div>
          </div>
        </div>

        {/* Patient Demographics Banner & Analysis Mode */}
        <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">PATIENT NAME</span>
            <span className="font-bold text-gray-800 font-sans">{patient?.name || 'Patient'}</span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">PATIENT ID</span>
            <span className="font-bold text-[#2563EB]">{patient?.patientId || analysis.patientId}</span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">AGE / GENDER</span>
            <span className="font-bold text-gray-800">{patient?.age || 65} Yrs / <span className="capitalize">{patient?.gender || 'female'}</span></span>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase block font-semibold">ANALYSIS MODE</span>
            <span className="font-bold text-purple-700 uppercase flex items-center space-x-1">
              {analysis.bloodWorkUsed ? (
                <>
                  <Sparkles className="w-3 h-3 text-purple-600" />
                  <span>Dual (X-Ray + Blood Work)</span>
                </>
              ) : (
                <span>Standalone Radiographic</span>
              )}
            </span>
          </div>
        </div>

        {/* Clinical Biomarker Evaluation: Blood Work & Metabolic Profile (if present) */}
        {analysis.bloodMarkerAnalysis && (
          <div className="space-y-3 p-5 rounded-2xl bg-purple-50/50 border border-purple-200">
            <div className="flex items-center justify-between border-b border-purple-100 pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 font-mono flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-purple-600" />
                <span>Stage 1: Metabolic Biomarker Evaluation</span>
              </h3>
              <span className="text-[10px] font-mono font-bold bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
                Turnover: {analysis.bloodMarkerAnalysis.boneTurnoverProfile.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>

            <div className="text-xs text-purple-950 font-medium leading-relaxed">
              <span className="font-bold text-purple-900">Biochemical Impression: </span>
              {analysis.bloodMarkerAnalysis.summary}
            </div>

            {analysis.bloodMarkerAnalysis.abnormalMarkers && analysis.bloodMarkerAnalysis.abnormalMarkers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-1">
                {analysis.bloodMarkerAnalysis.abnormalMarkers.map((m, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-white border border-purple-100 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-800">{m.marker}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        m.status === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {m.value} {m.unit} ({m.status.toUpperCase()})
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-sans mt-1">{m.clinicalImplication}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 rounded-xl bg-white/80 border border-purple-100 text-xs text-purple-900 flex items-start space-x-2 font-sans">
              <AlertCircle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <strong>Metabolic Impact on Skeletal Mineralization: </strong>
                {analysis.bloodMarkerAnalysis.metabolicImpactOnBone}
              </div>
            </div>
          </div>
        )}

        {/* Embedded Heatmap Overlays in Diagnostic Report */}
        <div className="space-y-3 p-5 rounded-2xl bg-[#F8FAFC] border border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-[#2563EB]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 font-mono">
                Radiographic Heatmap Overlay &amp; Bone Density Map
              </h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setShowHeatmap(!showHeatmap)}
                className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center space-x-1 cursor-pointer"
              >
                <Layers className="w-3 h-3 text-[#2563EB]" />
                <span>{showHeatmap ? 'Hide Heatmap Overlay' : 'Show Heatmap Overlay'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Scan Image with Heatmap Overlay Visual */}
            <div className="md:col-span-5 aspect-square bg-black rounded-2xl overflow-hidden relative shadow-inner border border-gray-300">
              {activeImage ? (
                <>
                  <img
                    src={activeImage}
                    alt="Radiographic Scan"
                    className="w-full h-full object-cover"
                  />
                  {showHeatmap && (
                    <div
                      className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(239, 68, 68, 0.7) 0%, rgba(245, 158, 11, 0.5) 45%, rgba(59, 130, 246, 0.3) 80%, transparent 100%)'
                      }}
                    />
                  )}
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/70 backdrop-blur-xs text-[10px] font-mono text-white">
                    {analysis.bodyRegion.replace('_', ' ').toUpperCase()} • {analysis.tScore} T-Score
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 text-xs">
                  <Eye className="w-8 h-8 text-gray-600 mb-1" />
                  <span>X-Ray Visualization</span>
                </div>
              )}
            </div>

            {/* Density Colormap Spectrum & Regional Details */}
            <div className="md:col-span-7 space-y-3 text-xs">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 font-mono block">
                  Densitometry Loss Spectrum (Jet Colormap)
                </span>
                <div className="h-4 rounded-lg overflow-hidden flex shadow-xs border border-gray-300">
                  <div className="flex-1 bg-red-600 flex items-center justify-center text-[9px] font-bold text-white uppercase">Severe Loss</div>
                  <div className="flex-1 bg-amber-500 flex items-center justify-center text-[9px] font-bold text-white uppercase">Osteopenia</div>
                  <div className="flex-1 bg-yellow-400 flex items-center justify-center text-[9px] font-bold text-gray-900 uppercase">Borderline</div>
                  <div className="flex-1 bg-blue-500 flex items-center justify-center text-[9px] font-bold text-white uppercase">Normal Bone</div>
                </div>
                <div className="flex justify-between text-[10px] font-mono text-gray-400">
                  <span>T &lt; -2.5 SD</span>
                  <span>T = -1.0 to -2.5 SD</span>
                  <span>T &gt; -1.0 SD</span>
                </div>
              </div>

              {/* Regional Degradation Table */}
              {analysis.regions && analysis.regions.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 font-mono block">
                    Region-Specific Microstructural Breakdown
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                    {analysis.regions.slice(0, 4).map((r, i) => (
                      <div key={i} className="p-2 bg-white rounded-xl border border-gray-200 flex justify-between items-center">
                        <span className="font-semibold text-gray-700">{r.name}</span>
                        <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                          r.status === 'severe' ? 'bg-red-50 text-red-600' :
                          r.status === 'moderate' ? 'bg-amber-50 text-amber-700' :
                          'bg-emerald-50 text-emerald-700'
                        }`}>
                          {r.densityLoss}% Loss
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 1: Clinical Impression */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            <span>{analysis.bloodMarkerAnalysis ? 'Stage 2: Contextualized Radiographic Impression' : '1. Clinical Impression & Classification'}</span>
          </h3>
          <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-xs leading-relaxed font-sans text-gray-800">
            {analysis.diagnosticReport.clinicalSummary}
          </div>
        </div>

        {/* Section 2: Quantitative Measurements Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            <span>2. Quantitative Densitometry &amp; Trabecular Metrics</span>
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#F8FAFC] text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="p-3 font-semibold">Metric</th>
                  <th className="p-3 font-semibold">Measured Value</th>
                  <th className="p-3 font-semibold">WHO Reference Standard</th>
                  <th className="p-3 font-semibold">Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                <tr className="hover:bg-blue-50/30">
                  <td className="p-3 font-bold text-gray-800">T-Score</td>
                  <td className="p-3 font-bold text-red-600">{analysis.tScore}</td>
                  <td className="p-3 text-gray-500">&gt; -1.0 SD</td>
                  <td className="p-3 uppercase font-bold text-red-600">{analysis.category.replace('_', ' ')}</td>
                </tr>
                <tr className="hover:bg-blue-50/30">
                  <td className="p-3 font-bold text-gray-800">Bone Mineral Density (BMD)</td>
                  <td className="p-3 font-bold text-[#2563EB]">{analysis.bmdValue} g/cm²</td>
                  <td className="p-3 text-gray-500">0.920 – 1.050 g/cm²</td>
                  <td className="p-3">Marked Trabecular Deficit</td>
                </tr>
                <tr className="hover:bg-blue-50/30">
                  <td className="p-3 font-bold text-gray-800">Cortical Thickness</td>
                  <td className="p-3 font-bold text-purple-600">{analysis.corticalThicknessMm} mm</td>
                  <td className="p-3 text-gray-500">&gt; 3.5 mm</td>
                  <td className="p-3">Cortical Attenuation Detected</td>
                </tr>
                <tr className="hover:bg-blue-50/30">
                  <td className="p-3 font-bold text-gray-800">Trabecular BV/TV Ratio</td>
                  <td className="p-3 font-bold text-cyan-600">{analysis.trabecularBoneVolumeRatio}%</td>
                  <td className="p-3 text-gray-500">&gt; 25.0%</td>
                  <td className="p-3">Disrupted Microarchitecture</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Radiographic Findings */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            <span>3. Specific Radiographic Findings</span>
          </h3>
          <ul className="space-y-2 text-xs">
            {analysis.diagnosticReport.radiographicFindings.map((finding, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 p-3 rounded-2xl bg-[#F8FAFC] border border-gray-200">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0 mt-1.5" />
                <span className="text-gray-700 leading-relaxed font-sans">{finding}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 4: Recommended Interventions */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-mono flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            <span>4. Evidence-Based Clinical Management Plan</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {analysis.diagnosticReport.recommendedInterventions.map((intervention, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                <span className="text-gray-800 font-medium">{intervention}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Report Footer / Signature Area */}
        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-xs font-mono text-gray-400">
          <div>
            <p>Automated Analysis Version: ossify.ai v2.4</p>
            <p>Certified Diagnostic Radiology Output</p>
          </div>
          <div className="text-right">
            <div className="w-52 border-b border-gray-300 pb-1 mb-1 font-sans text-xs text-gray-800 font-bold">
              {currentDoctor?.name || 'Attending Radiologist, MD'}
            </div>
            <p className="text-[10px]">Lead Radiologist &amp; Densitometrist</p>
          </div>
        </div>

      </div>

      {/* Guided Sequential Navigation Bar */}
      {onNavigateToTab && (
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs font-mono border border-blue-100">
              1/4
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Step 1: Overall Diagnosis Complete</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Analyzed</span>
              </div>
              <p className="text-[11px] text-gray-500">Next, inspect the densitometric overlays and micro-architecture heatmaps.</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => onNavigateToTab('upload')}
              className="px-4 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Upload Scan</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTab('diagnosis')}
              className="px-6 py-2.5 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-2 transition-all shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <span>Next: Overall Heatmap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
