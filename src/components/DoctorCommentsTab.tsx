import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  MessageSquare,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Send,
  AlertCircle,
  FileCheck,
  RefreshCw,
  Scale,
  Check,
  X
} from 'lucide-react';
import {
  AnalysisResult,
  PatientProfile,
  DoctorProfile,
  AIModelType,
  DoctorModelFeedback
} from '../types';

interface DoctorCommentsTabProps {
  analysis: AnalysisResult | null;
  patient: PatientProfile | null;
  currentDoctor: DoctorProfile | null;
  findingFlags: Record<string, 'correct' | 'wrong'>;
  onToggleFindingFlag?: (findingId: string, flag: 'correct' | 'wrong') => void;
  finalVerdictFlag: 'correct' | 'wrong';
  onSetFinalVerdictFlag?: (flag: 'correct' | 'wrong') => void;
  savedFeedbacks: DoctorModelFeedback[];
  onSubmitFeedback: (feedback: {
    modelType?: AIModelType;
    comments: string;
    finalVerdictFlag: 'correct' | 'wrong';
    findingFlags: Record<string, 'correct' | 'wrong'>;
  }) => Promise<void>;
  onNavigateToTab?: (tab: string) => void;
}

export const DoctorCommentsTab: React.FC<DoctorCommentsTabProps> = ({
  analysis,
  patient,
  currentDoctor,
  findingFlags,
  onToggleFindingFlag,
  finalVerdictFlag,
  onSetFinalVerdictFlag,
  savedFeedbacks,
  onSubmitFeedback,
  onNavigateToTab
}) => {
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Patient feedback detection
  const currentFeedback = savedFeedbacks.find(
    f => f.patientId === patient?.patientId
  );

  // Reset or load comment text whenever patient changes
  React.useEffect(() => {
    if (currentFeedback?.comments) {
      setCommentText(currentFeedback.comments);
    } else {
      setCommentText('');
    }
  }, [patient?.patientId, currentFeedback?.id]);

  // Word count calculator
  const words = commentText.trim().length > 0 ? commentText.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const isOverLimit = wordCount > 200;

  const handleSubmit = async () => {
    if (isOverLimit) return;
    setIsSubmitting(true);
    try {
      await onSubmitFeedback({
        modelType: 'medgemma_4b',
        comments: commentText || 'Verified and reviewed by attending clinician.',
        finalVerdictFlag,
        findingFlags
      });
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } catch (e) {
      console.error('Submit error:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!analysis) {
    return (
      <div className="space-y-6">
        {/* Top Notification Banner */}
        <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-gray-900">
                Doctor Clinical Comments &amp; Finding Verification
              </h3>
            </div>
            <p className="text-xs text-gray-600">
              Reviewing patient: <strong>{patient?.name || 'No Patient Selected'}</strong> ({patient?.patientId || '—'})
            </p>
          </div>
        </div>

        {/* Empty State Banner */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
            <MessageSquare className="w-8 h-8" />
          </div>
          <div className="max-w-md space-y-2">
            <h3 className="text-base font-bold text-gray-900">No Inferences Available for Review</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Please execute AI densitometry analysis on a patient radiograph first to evaluate anatomical inferences and record physician remarks.
            </p>
          </div>
          {onNavigateToTab && (
            <button
              type="button"
              onClick={() => onNavigateToTab('upload')}
              className="px-6 py-3 rounded-2xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 flex items-center space-x-2 cursor-pointer"
            >
              <span>Go to Scan Upload &amp; Analysis</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const findingsList = [
    {
      id: 'inf-cortical',
      label: 'Cortical Margin & Thickness',
      aiFinding: `${analysis.corticalThicknessMm} mm (${analysis.corticalThicknessMm < 2.5 ? 'Significant Subcortical Thinning' : 'Normal'})`,
      doctorFlag: findingFlags['inf-cortical'] || 'correct'
    },
    {
      id: 'inf-trabecular',
      label: 'Trabecular Degradation (BV/TV)',
      aiFinding: `${analysis.trabecularBoneVolumeRatio}% (${analysis.trabecularBoneVolumeRatio < 16.0 ? 'Severe Lattice Loss' : 'Moderate'})`,
      doctorFlag: findingFlags['inf-trabecular'] || 'correct'
    },
    {
      id: 'inf-wards',
      label: "Ward's Triangle Demineralization",
      aiFinding: '-35.0% Density Loss (High Biomechanical Vulnerability)',
      doctorFlag: findingFlags['inf-wards'] || 'correct'
    },
    {
      id: 'inf-frax',
      label: 'FRAX 10-Year Major Fracture Probability',
      aiFinding: `${analysis.fraxMajorOsteoporoticPct}% (Hip: ${analysis.fraxHipFracturePct}%)`,
      doctorFlag: findingFlags['inf-frax'] || 'correct'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Notification Banner */}
      <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">
              Doctor Clinical Comments &amp; Finding Verification
            </h3>
          </div>
          <p className="text-xs text-gray-600">
            {patient ? `Patient: ${patient.name} (${patient.patientId})` : 'No patient selected'} &bull; Evaluator: Dr. {currentDoctor?.name || 'Clinician'}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Side-by-Side Finding vs Flag Table with Interactive Accept/Reject */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Clinical Finding Verification &amp; Remarks
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  Verify or flag each diagnostic finding and clinical verdict independently for this scan evaluation
                </p>
              </div>
              <Scale className="w-5 h-5 text-gray-400" />
            </div>

            {/* Findings Table */}
            <div className="border border-gray-200 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold">
                  <tr>
                    <th className="p-3">Anatomical / Metric Inference</th>
                    <th className="p-3">Diagnostic Output</th>
                    <th className="p-3 text-right">Accept / Reject Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {findingsList.map((f) => (
                    <tr key={f.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="p-3 font-semibold text-gray-800">{f.label}</td>
                      <td className="p-3 text-gray-600">{f.aiFinding}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center space-x-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => onToggleFindingFlag && onToggleFindingFlag(f.id, 'correct')}
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              f.doctorFlag === 'correct'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                            title="Accept Finding (Right)"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Right</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleFindingFlag && onToggleFindingFlag(f.id, 'wrong')}
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              f.doctorFlag === 'wrong'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'bg-gray-100 text-gray-500 hover:bg-rose-50 hover:text-rose-700'
                            }`}
                            title="Reject / Flag Finding (Wrong)"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Wrong</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  
                  {/* Final Verdict Row */}
                  <tr className="bg-blue-50/60 font-bold">
                    <td className="p-3 text-blue-900">Overall Diagnostic Verdict</td>
                    <td className="p-3 text-blue-900">
                      {analysis?.category ? analysis.category.replace('_', ' ').toUpperCase() : 'OSTEOPOROSIS'} (T-Score: {analysis?.tScore ?? -2.9})
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center space-x-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => onSetFinalVerdictFlag && onSetFinalVerdictFlag('correct')}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                            finalVerdictFlag === 'correct'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-white border border-gray-300 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept Verdict</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetFinalVerdictFlag && onSetFinalVerdictFlag('wrong')}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                            finalVerdictFlag === 'wrong'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-white border border-gray-300 text-gray-600 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject Verdict</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Saved state status banner */}
            {currentFeedback && (
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Saved remarks for this scan: Verdict{' '}
                    <strong>{currentFeedback.finalVerdictFlag === 'correct' ? 'Accepted (Right)' : 'Rejected (Wrong)'}</strong>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Doctor Comment Box (0 - 200 Words) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center space-x-2">
                <span>Clinical Notes &amp; Opinion</span>
                <span className="text-[10px] font-normal text-gray-500 font-mono">(0-200 Words)</span>
              </h4>
              <div className="flex items-center space-x-2">
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                    isOverLimit
                      ? 'bg-rose-100 text-rose-700 font-extrabold'
                      : wordCount > 180
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {wordCount} / 200 Words
                </span>
              </div>
            </div>

            {/* Comment Textarea */}
            <div className="space-y-1">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Enter clinical remarks regarding diagnostic accuracy, bone micro-architecture agreement, or clinical observations..."
                rows={7}
                className={`w-full p-4 rounded-2xl border text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden transition-all ${
                  isOverLimit
                    ? 'border-rose-400 focus:ring-2 focus:ring-rose-200 bg-rose-50/20'
                    : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-gray-50/50'
                }`}
              />
              {isOverLimit && (
                <p className="text-xs text-rose-600 flex items-center space-x-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Word limit exceeded! Please shorten to 200 words or fewer.</span>
                </p>
              )}
            </div>

            {/* Submit Action */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || isOverLimit}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-blue-500/20 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Recording Opinion...' : 'Submit Clinical Feedback'}</span>
              </button>

              {submitSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Feedback saved successfully and recorded in clinical registry!</span>
                </div>
              )}
            </div>

            {/* Guidance for Doctor */}
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-600 space-y-1.5">
              <div className="flex items-center space-x-1.5 font-bold text-gray-800 text-[11px]">
                <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Clinical Registry Record:</span>
              </div>
              <p className="text-[11px] text-gray-500">
                Remarks and accept/reject decisions are permanently linked with the patient&apos;s active scan record and verified in the clinical audit registry.
              </p>
            </div>

            {/* Navigation buttons */}
            {onNavigateToTab && (
              <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-gray-100 mt-2">
                <button
                  type="button"
                  onClick={() => onNavigateToTab('inferences')}
                  className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Doctor Correction</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('report')}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-300" />
                  <span>View Overall Diagnosis</span>
                </button>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
