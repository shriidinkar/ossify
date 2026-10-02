import React, { useState, useEffect } from 'react';
import { AnalysisResult, DoctorFeedback, PatientProfile, DoctorProfile, PatientXrayScan } from '../types';
import {
  ThumbsUp,
  ThumbsDown,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  UserCheck,
  Clock,
  Send,
  RefreshCw,
  FileText,
  Eye,
  Activity,
  Image as ImageIcon,
  User,
  ChevronRight,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';

interface DoctorFeedbackTabProps {
  analysis: AnalysisResult | null;
  patient?: PatientProfile;
  patients?: PatientProfile[];
  onSelectPatient?: (p: PatientProfile) => void;
  scans?: PatientXrayScan[];
  xrayScans?: PatientXrayScan[];
  selectedScanId?: string;
  onSelectScan?: (scan: PatientXrayScan) => void;
  activeImage?: string;
  onSelectImage?: (imgUrl: string) => void;
  onNavigateToTab?: (tab: string) => void;
  isDarkMode?: boolean;
  currentDoctor?: DoctorProfile | null;
}

export function DoctorFeedbackTab({
  analysis,
  patient,
  patients = [],
  onSelectPatient,
  scans = [],
  xrayScans = [],
  selectedScanId,
  onSelectScan,
  activeImage,
  onSelectImage,
  onNavigateToTab,
  currentDoctor
}: DoctorFeedbackTabProps) {
  const effectiveScans = xrayScans.length > 0 ? xrayScans : scans;
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(currentDoctor?.doctorId || '');
  const [doctorId, setDoctorId] = useState<string>(currentDoctor?.doctorId || 'DOC_SMITH');
  const [doctorName, setDoctorName] = useState<string>(currentDoctor?.name || 'Dr. John Smith, MD');
  const [rating, setRating] = useState<'thumbs_up' | 'thumbs_down'>('thumbs_up');
  const [comments, setComments] = useState<string>('');
  
  const [feedbackList, setFeedbackList] = useState<DoctorFeedback[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);

  // Sync with currentDoctor when it changes
  useEffect(() => {
    if (currentDoctor) {
      setSelectedDoctorId(currentDoctor.doctorId);
      setDoctorId(currentDoctor.doctorId);
      setDoctorName(currentDoctor.name);
    }
  }, [currentDoctor]);

  // Fetch doctors list from PostgreSQL
  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await fetch('/api/v1/doctors');
      if (res.ok) {
        const j = await res.json();
        const docs: DoctorProfile[] = j.data || [];
        setDoctors(docs);
        if (docs.length > 0 && !currentDoctor) {
          setSelectedDoctorId(docs[0].doctorId);
          setDoctorId(docs[0].doctorId);
          setDoctorName(docs[0].name);
        }
      }
    } catch (e) {
      console.warn('Failed to load doctors', e);
    }
  };

  const handleDoctorSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedDoctorId(val);
    if (val === 'custom') {
      setDoctorId('');
      setDoctorName('');
    } else {
      const doc = doctors.find(d => d.doctorId === val);
      if (doc) {
        setDoctorId(doc.doctorId);
        setDoctorName(doc.name);
      }
    }
  };

  // Filter scans for the currently active patient
  const patientScans = effectiveScans.filter(s => !patient || s.patientId === patient.patientId);

  // Calculate word count
  const words = comments.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;

  const isWordCountValid = rating === 'thumbs_down'
    ? (wordCount > 0 && wordCount <= 200)
    : (wordCount <= 200);

  useEffect(() => {
    setComments('');
    setSubmitSuccess(null);
    setSubmitError(null);
    fetchDoctorFeedback();
  }, [analysis?.scanId, patient?.patientId]);

  const fetchDoctorFeedback = async () => {
    setIsLoadingHistory(true);
    try {
      const url = analysis?.scanId 
        ? `/api/v1/doctor-feedback?scanId=${analysis.scanId}`
        : '/api/v1/doctor-feedback';
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setFeedbackList(json.data || []);
      }
    } catch (err) {
      console.warn('Failed to fetch doctor feedback history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setSubmitError(null);

    if (!analysis) {
      setSubmitError('No active scan analysis available to verify. Please select a scan or run an analysis first.');
      return;
    }

    if (!doctorId.trim() || !doctorName.trim()) {
      setSubmitError('Doctor ID and Name are required.');
      return;
    }

    if (rating === 'thumbs_down' && !comments.trim()) {
      setSubmitError('Clinical comments are required when disagreeing with the AI diagnosis (up to 200 words).');
      return;
    }

    if (wordCount > 200) {
      setSubmitError(`Comments cannot exceed 200 words. Current word count: ${wordCount} words.`);
      return;
    }

    setIsSubmitting(true);

    const finalComment = comments.trim() || 'Verified and agreed with AI diagnostic evaluation.';

    try {
      const res = await fetch('/api/v1/doctor-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scanId: analysis.scanId,
          imageId: analysis.imageId || analysis.scanId,
          patientId: patient?.patientId || analysis.patientId,
          doctorId: doctorId.trim(),
          doctorName: doctorName.trim(),
          rating,
          comments: finalComment
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to record doctor feedback in database');
      }

      setSubmitSuccess('Doctor verification recorded in clinical registry successfully!');
      if (rating === 'thumbs_up') setComments('');
      fetchDoctorFeedback();
    } catch (err: any) {
      setSubmitError(err.message || 'Error communicating with server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const preliminaryScreen = analysis?.preliminaryScreen;

  return (
    <div className="space-y-6">
      {/* 1. Feature Quick-Navigation Tabs for Doctors */}
      {onNavigateToTab && (
        <div className="p-4 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-gray-500 font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span>review</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigateToTab('report')}
              className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-blue-200"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Diagnostic Report</span>
            </button>

            <button
              onClick={() => onNavigateToTab('diagnosis')}
              className="px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-purple-200"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Heatmap Overlays</span>
            </button>

            <button
              onClick={() => onNavigateToTab('metrics')}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-emerald-200"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Model Metrics</span>
            </button>

            <button
              onClick={() => onNavigateToTab('upload')}
              className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-gray-200"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Scan Uploads</span>
            </button>

            <button
              onClick={() => onNavigateToTab('studio')}
              className="px-3.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-gray-200"
            >
              <User className="w-3.5 h-3.5" />
              <span>Patient Profile</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Patient and Image Switcher Card */}
      <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900">
                Patient &amp; Image Verification Selector
              </h4>
              <p className="text-xs text-gray-400">
                Select a patient and choose their specific X-ray scan image to verify below.
              </p>
            </div>
          </div>

          {/* Patient Selector Dropdown */}
          {patients.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500 font-medium">Patient:</span>
              <select
                value={patient?.patientId || ''}
                onChange={(e) => {
                  const target = patients.find(p => p.patientId === e.target.value);
                  if (target && onSelectPatient) onSelectPatient(target);
                }}
                className="bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-800 font-bold focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                {patients.map(p => (
                  <option key={p.patientId} value={p.patientId}>
                    {p.name} ({p.patientId}) - {p.age}y / {p.gender}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Patient Scan Images Tabs / Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-gray-600">
            <span className="uppercase text-[10px] tracking-wider text-gray-400">
              Scans for {patient?.name || 'Current Patient'} ({patientScans.length}):
            </span>
            {patientScans.length > 0 && (
              <span className="text-[11px] text-blue-600 font-normal">
                Click any scan to select for verification
              </span>
            )}
          </div>

          {patientScans.length === 0 ? (
            <div className="p-4 text-center rounded-2xl bg-[#F8FAFC] border border-gray-100 text-xs text-gray-400">
              No scans uploaded for {patient?.name || 'this patient'} yet.
              {onNavigateToTab && (
                <button
                  onClick={() => onNavigateToTab('upload')}
                  className="ml-2 text-[#2563EB] font-bold hover:underline cursor-pointer"
                >
                  Upload a scan now
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-1">
              {patientScans.map((scan) => {
                const isSelected = (analysis?.scanId === scan.scanId || analysis?.imageId === scan.imageId || selectedScanId === scan.scanId);
                return (
                  <button
                    key={scan.scanId}
                    type="button"
                    onClick={() => {
                      if (onSelectScan) onSelectScan(scan);
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col space-y-2 group ${
                      isSelected
                        ? 'bg-blue-50 border-[#2563EB] shadow-sm ring-2 ring-[#2563EB]/20'
                        : 'bg-[#F8FAFC] border-gray-200 hover:bg-gray-100 hover:border-blue-200'
                    }`}
                  >
                    <div className="aspect-square bg-black rounded-xl overflow-hidden relative">
                      <img
                        src={scan.imageDataUrl}
                        alt={scan.imageId}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                          ✓
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-gray-800 truncate">{scan.imageId}</p>
                      <p className="text-[10px] text-gray-500 capitalize">{scan.bodyRegion?.replace('_', ' ') || 'Scan'}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. Main Verification Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Diagnostic Preliminary Screen Summary & Doctor Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Preliminary Visual Screen Summary Box */}
          {preliminaryScreen && (
            <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-[#2563EB]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800">
                    AI Visual Preliminary Screen Summary
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-full font-bold">
                  Scan: {analysis?.scanId || analysis?.imageId}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-gray-100">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">AI Category</span>
                  <span className="text-sm font-bold text-gray-800 uppercase">{preliminaryScreen.qualitative_classification || analysis?.category}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-gray-100">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Bone Impression</span>
                  <span className="text-sm font-bold text-red-600 capitalize">{preliminaryScreen.bone_density_impression || 'Reduced'}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-gray-100">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Confidence</span>
                  <span className="text-sm font-bold text-emerald-600 uppercase">{preliminaryScreen.confidence}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100 text-xs text-gray-700 space-y-1">
                <span className="font-bold text-[#2563EB]">Visual Features: </span>
                <p className="leading-relaxed">{preliminaryScreen.key_visual_features || analysis?.diagnosticReport.clinicalSummary}</p>
              </div>
            </div>
          )}

          {/* Doctor Verification Interactive Form */}
          <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 border-b border-gray-100 pb-3 flex items-center justify-between">
              <span>Submit Clinical Validation Decision</span>
              <span className="text-[10px] font-mono text-gray-400 font-normal">Patient: {patient?.name || 'Active'}</span>
            </h4>

            {submitSuccess && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center space-x-2 animate-fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center space-x-2 animate-fade-in">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Doctor ID *</label>
                  <input
                    type="text"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    placeholder="e.g. DOC_SMITH"
                    required
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2 text-gray-800 font-mono text-xs focus:outline-none focus:border-[#2563EB] focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Doctor Name &amp; Title *</label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="e.g. Dr. John Smith"
                    required
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2 text-gray-800 text-xs focus:outline-none focus:border-[#2563EB] focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Thumbs Up / Thumbs Down Toggle */}
              <div className="space-y-2">
                <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider block">
                  Diagnostic Agreement Decision *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRating('thumbs_up');
                      setSubmitError(null);
                    }}
                    className={`p-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
                      rating === 'thumbs_up'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-700 shadow-sm'
                        : 'bg-[#F8FAFC] border-gray-200 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    <ThumbsUp className={`w-5 h-5 ${rating === 'thumbs_up' ? 'text-emerald-600 fill-emerald-600' : 'text-gray-400'}`} />
                    <span>Agree with AI Diagnosis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRating('thumbs_down');
                      setSubmitError(null);
                    }}
                    className={`p-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
                      rating === 'thumbs_down'
                        ? 'bg-red-50 border-red-400 text-red-700 shadow-sm'
                        : 'bg-[#F8FAFC] border-gray-200 text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    <ThumbsDown className={`w-5 h-5 ${rating === 'thumbs_down' ? 'text-red-600 fill-red-600' : 'text-gray-400'}`} />
                    <span>Disagree / Modify Diagnosis</span>
                  </button>
                </div>
              </div>

              {/* Conditional Comment Field: Required only if Disagree, Optional if Agree */}
              {rating === 'thumbs_down' ? (
                <div className="space-y-1.5 p-4 rounded-2xl bg-amber-50/50 border border-amber-200 animate-fade-in">
                  <div className="flex justify-between items-center text-xs">
                    <label className="text-amber-800 font-bold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Doctor Comments &amp; Justification (Required for Disagreement)</span>
                    </label>
                    <span className={`font-mono text-[11px] ${wordCount > 200 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                      {wordCount} / 200 words
                    </span>
                  </div>

                  <textarea
                    rows={4}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Provide your clinical observation, corrected T-score estimation, or justification for disagreement (max 200 words)..."
                    required
                    className="w-full bg-white border border-amber-300 rounded-xl p-3 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] font-sans"
                  />

                  {wordCount > 200 && (
                    <p className="text-[11px] text-red-600 font-mono font-bold flex items-center space-x-1">
                      <span>⚠️ Comments exceed 200 words limit ({wordCount}/200 words). Please shorten to submit.</span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-xs text-emerald-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold">Doctor agrees with AI diagnosis (Written comments optional).</span>
                    </div>
                    <span className={`font-mono text-[11px] ${wordCount > 200 ? 'text-red-600 font-bold' : 'text-emerald-700'}`}>
                      {wordCount} / 200 words
                    </span>
                  </div>

                  <textarea
                    rows={2}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Optional physician remarks or treatment notes (max 200 words)..."
                    className="w-full bg-white border border-emerald-200 rounded-xl p-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] font-sans placeholder:text-gray-400"
                  />

                  {wordCount > 200 && (
                    <p className="text-[11px] text-red-600 font-mono font-bold">
                      ⚠️ Comments exceed 200 words limit ({wordCount}/200 words). Please shorten to submit.
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !isWordCountValid}
                  className="py-3 px-6 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Recording Decision...' : 'Submit Verification Decision'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Historical Verification Log */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#2563EB]" />
                <span>Verification Audit Trail</span>
              </h4>
              <span className="text-[10px] font-mono text-gray-400">
                {feedbackList.length} recorded
              </span>
            </div>

            {feedbackList.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#F8FAFC] border border-gray-100 text-xs text-gray-400">
                <UserCheck className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p>No physician verifications recorded for this scan yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {feedbackList.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-4 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-blue-200 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-800">{fb.doctorName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center space-x-1 ${
                        fb.rating === 'thumbs_up'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}>
                        {fb.rating === 'thumbs_up' ? (
                          <>
                            <ThumbsUp className="w-3 h-3" />
                            <span>Agreed</span>
                          </>
                        ) : (
                          <>
                            <ThumbsDown className="w-3 h-3" />
                            <span>Disagreed</span>
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed font-sans bg-white p-2.5 rounded-xl border border-gray-100">
                      "{fb.comments}"
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1">
                      <span>Doctor ID: {fb.doctorId}</span>
                      <span>{new Date(fb.verifiedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
