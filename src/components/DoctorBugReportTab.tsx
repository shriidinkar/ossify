import React, { useState, useEffect } from 'react';
import {
  Bug,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  ShieldAlert,
  Monitor,
  Smartphone,
  MessageSquare,
  ArrowLeft,
  Trash2,
  Check,
  Search,
  Filter,
  Info
} from 'lucide-react';
import {
  DoctorProfile,
  DoctorBugReport,
  BugCategory,
  BugSeverity,
  BugStatus
} from '../types';

interface DoctorBugReportTabProps {
  currentDoctor: DoctorProfile | null;
  onNavigateToTab?: (tab: string) => void;
}

export const DoctorBugReportTab: React.FC<DoctorBugReportTabProps> = ({
  currentDoctor,
  onNavigateToTab
}) => {
  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BugCategory>('mobile_ui');
  const [severity, setSeverity] = useState<BugSeverity>('medium');
  const [description, setDescription] = useState('');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [expectedBehavior, setExpectedBehavior] = useState('');
  const [actualBehavior, setActualBehavior] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto-detected client specs
  const [systemInfo] = useState(() => {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isMobile = /Android|iPhone|iPad|iPod/i.test(ua);
    const os = isMobile ? (ua.includes('iPhone') || ua.includes('iPad') ? 'iOS' : 'Android') : (ua.includes('Mac') ? 'macOS' : ua.includes('Windows') ? 'Windows' : 'Linux');
    const browser = ua.includes('Chrome') ? 'Chrome' : ua.includes('Safari') && !ua.includes('Chrome') ? 'Safari' : ua.includes('Firefox') ? 'Firefox' : 'Browser';
    const viewport = typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '1920x1080';
    return { browser, os, viewport };
  });

  // Bug Reports List State
  const [reports, setReports] = useState<DoctorBugReport[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | BugStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState<'form' | 'history'>('form');

  // Load existing bug reports
  const fetchBugReports = async () => {
    setIsLoadingReports(true);
    try {
      const res = await fetch('/api/v1/bug-reports');
      if (res.ok) {
        const json = await res.json();
        setReports(json.data || []);
      }
    } catch (err) {
      console.warn('Failed to fetch bug reports from PostgreSQL:', err);
    } finally {
      setIsLoadingReports(false);
    }
  };

  useEffect(() => {
    fetchBugReports();
  }, []);

  const handleFileAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage({ type: 'error', text: 'Screenshot / attachment size limit is 5MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      setAttachmentUrl(loadEvt.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      setStatusMessage({ type: 'error', text: 'Please fill in both a Title and detailed Description for this report.' });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const payload = {
        title: title.trim(),
        category,
        severity,
        description: description.trim(),
        stepsToReproduce: stepsToReproduce.trim() || undefined,
        expectedBehavior: expectedBehavior.trim() || undefined,
        actualBehavior: actualBehavior.trim() || undefined,
        systemInfo,
        attachmentUrl: attachmentUrl || undefined,
        doctorId: currentDoctor?.doctorId || 'clinical_staff',
        doctorName: currentDoctor?.name || 'Attending Physician',
        doctorEmail: currentDoctor?.email || `${currentDoctor?.doctorId || 'doctor'}@hospital.org`
      };

      const res = await fetch('/api/v1/bug-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit feedback report');
      }

      setStatusMessage({
        type: 'success',
        text: `Feedback report ${data.report?.id || 'successfully'} submitted. Our clinical support team has been notified.`
      });

      // Clear inputs
      setTitle('');
      setDescription('');
      setStepsToReproduce('');
      setExpectedBehavior('');
      setActualBehavior('');
      setAttachmentUrl('');

      // Refresh reports
      await fetchBugReports();
      setActiveView('history');
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Error saving bug report' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredReports = reports.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.doctorName.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getSeverityBadge = (sev: BugSeverity) => {
    switch (sev) {
      case 'critical':
        return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">Critical</span>;
      case 'high':
        return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-700 border border-amber-200">High</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-100 text-blue-700 border border-blue-200">Medium</span>;
      case 'low':
        return <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Low</span>;
    }
  };

  const getStatusBadge = (st: BugStatus) => {
    switch (st) {
      case 'open':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center space-x-1"><Clock className="w-3 h-3" /><span>Open</span></span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center space-x-1"><RefreshCw className="w-3 h-3 animate-spin" /><span>In Progress</span></span>;
      case 'resolved':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1"><CheckCircle2 className="w-3 h-3" /><span>Resolved</span></span>;
      case 'closed':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">Closed</span>;
    }
  };

  const getCategoryLabel = (cat: BugCategory) => {
    switch (cat) {
      case 'mobile_ui': return 'Mobile UI & Responsiveness';
      case 'radiograph_upload': return 'Scan Upload & Radiographs';
      case 'ai_heatmap_inference': return 'AI Inference & Heatmaps';
      case 'dxa_metrics_calc': return 'DXA Calculation & Metrics';
      case 'patient_demographics':
      case 'patient_records': return 'Patient Records & Demographics';
      case 'doctor_account_auth':
      case 'authentication': return 'Authentication & Accounts';
      case 'bloodwork_panel': return 'Blood Work & Labs Panel';
      case 'report_export': return 'Diagnostic Report Export';
      case 'general_system': return 'General System & Performance';
      case 'other': return 'Other General Issues';
      default: return String(cat);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner & Header */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/20 shrink-0">
            <Bug className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Clinical Support &amp; Feedback</h1>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Encountered a clinical finding discrepancy, scan upload issue, or interface inquiry?
              Submit your notes directly to the clinical operations support team.
            </p>
          </div>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl self-start md:self-center">
          <button
            onClick={() => setActiveView('form')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 ${
              activeView === 'form'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bug className="w-3.5 h-3.5 text-rose-500" />
            <span>New Report</span>
          </button>
          <button
            onClick={() => setActiveView('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 ${
              activeView === 'history'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
            <span>Reported Bugs ({reports.length})</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center space-x-3 shadow-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span className="font-semibold flex-1">{statusMessage.text}</span>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* VIEW 1: SUBMISSION FORM */}
      {activeView === 'form' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>Doctor Incident & Defect Submission</span>
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">
                Doctor: {currentDoctor?.name || 'Dr. Chaitali, MD'}
              </span>
            </div>

            {/* Title & Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Issue Summary / Title *</span>
                  <span className="text-[11px] text-slate-400 font-normal">Concise, descriptive headline</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., DXA T-Score graph rendering delay on Safari iOS devices"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Subsystem / Feature Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BugCategory)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="mobile_ui">Mobile UI & Responsiveness (Touch, Drawer, Layout)</option>
                  <option value="radiograph_upload">Scan Upload & Radiograph Processing</option>
                  <option value="ai_heatmap_inference">AI Heatmap Overlays & Inference</option>
                  <option value="dxa_metrics_calc">DXA Calculation & Clinical Metrics</option>
                  <option value="patient_demographics">Patient Records & Demographics</option>
                  <option value="doctor_account_auth">Doctor Authentication & Account Settings</option>
                  <option value="general_system">General System, Lag or Backend Performance</option>
                </select>
              </div>

              {/* Severity */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Clinical Severity Level *</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'low', label: 'Low', desc: 'Cosmetic / Minor' },
                    { id: 'medium', label: 'Medium', desc: 'Workaround exists' },
                    { id: 'high', label: 'High', desc: 'Impacting workflow' },
                    { id: 'critical', label: 'Critical', desc: 'System blocking' }
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSeverity(s.id as BugSeverity)}
                      className={`p-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
                        severity === s.id
                          ? s.id === 'critical'
                            ? 'bg-rose-500 text-white border-rose-600 shadow-md'
                            : s.id === 'high'
                            ? 'bg-amber-500 text-white border-amber-600 shadow-md'
                            : s.id === 'medium'
                            ? 'bg-blue-600 text-white border-blue-700 shadow-md'
                            : 'bg-slate-700 text-white border-slate-800 shadow-md'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="capitalize">{s.label}</span>
                      <span className={`text-[9px] font-normal leading-tight mt-0.5 ${severity === s.id ? 'text-white/80' : 'text-slate-400'}`}>
                        {s.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Detailed Description *</span>
                <span className="text-[11px] text-slate-400 font-normal">Describe what occurred during clinical review</span>
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the defect or unexpected behavior. For example: When attempting to zoom or pan over the Ward's triangle contour on an iPad in landscape orientation, the canvas overlay drifts away from the femoral neck cortex."
                className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
              />
            </div>

            {/* Steps, Expected, Actual Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Steps to Reproduce</label>
                <textarea
                  rows={3}
                  value={stepsToReproduce}
                  onChange={(e) => setStepsToReproduce(e.target.value)}
                  placeholder="1. Open Scan&#10;2. Select Femoral Neck&#10;3. Click Run Scan Analysis"
                  className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Expected Behavior</label>
                <textarea
                  rows={3}
                  value={expectedBehavior}
                  onChange={(e) => setExpectedBehavior(e.target.value)}
                  placeholder="e.g., Overlay should lock smoothly onto anatomical boundary within 200ms."
                  className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Actual Observed Behavior</label>
                <textarea
                  rows={3}
                  value={actualBehavior}
                  onChange={(e) => setActualBehavior(e.target.value)}
                  placeholder="e.g., Frame rate drops below 15 FPS or overlay position offsets by 20px."
                  className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Screenshot Attachment & Diagnostic Meta */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
              {/* File Attachment */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Screenshot / Evidence Attachment (Optional)</label>
                <div className="flex items-center space-x-3">
                  <label className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-2 cursor-pointer transition-colors border border-slate-200">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image (Max 5MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileAttachment}
                      className="hidden"
                    />
                  </label>
                  {attachmentUrl && (
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <img src={attachmentUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachmentUrl('')}
                        className="text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Submit Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="text-[11px] text-slate-500 flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>Reports are securely transmitted to the clinical operations support team.</span>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-lg shadow-blue-600/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Submitting Report...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Clinical Feedback</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* VIEW 2: REPORTED BUGS HISTORY & STATUS LIST */}
      {activeView === 'history' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 mr-2 flex items-center space-x-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter Status:</span>
              </span>
              {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-2">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bugs..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2" />
              </div>

              <button
                onClick={fetchBugReports}
                title="Refresh bug reports"
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            </div>
          </div>

          {/* Bug Report Cards */}
          {filteredReports.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Bug className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No Bug Reports Found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No reports match your current filter. If you encountered a system bug, switch to "New Report" above to submit it.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-blue-200 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <span className="font-mono text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                        {report.id}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{report.title}</h3>
                    </div>

                    <div className="flex items-center space-x-2">
                      {getSeverityBadge(report.severity)}
                      {getStatusBadge(report.status)}
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 leading-relaxed">
                    {report.description}
                  </div>

                  {/* Steps / Expected if provided */}
                  {(report.stepsToReproduce || report.expectedBehavior) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] bg-slate-50/80 p-3 rounded-2xl border border-slate-100">
                      {report.stepsToReproduce && (
                        <div>
                          <span className="font-bold text-slate-700 block mb-0.5">Steps to Reproduce:</span>
                          <p className="text-slate-600 font-mono text-[10px] whitespace-pre-line">{report.stepsToReproduce}</p>
                        </div>
                      )}
                      {report.expectedBehavior && (
                        <div>
                          <span className="font-bold text-slate-700 block mb-0.5">Expected Behavior:</span>
                          <p className="text-slate-600">{report.expectedBehavior}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Backend Developer Notes (Crucial communication channel!) */}
                  {report.backendNotes && (
                    <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-start space-x-2.5">
                      <MessageSquare className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-indigo-900">
                        <span className="font-bold block text-[11px] uppercase tracking-wider text-indigo-700 mb-0.5">
                          Clinical Support Response:
                        </span>
                        <p>{report.backendNotes}</p>
                      </div>
                    </div>
                  )}

                  {/* Attachment if present */}
                  {report.attachmentUrl && (
                    <div className="pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Attached Screenshot:</span>
                      <div className="w-32 h-20 rounded-xl overflow-hidden border border-slate-200">
                        <img src={report.attachmentUrl} alt="Attached screenshot" className="w-full h-full object-cover cursor-pointer" onClick={() => window.open(report.attachmentUrl, '_blank')} />
                      </div>
                    </div>
                  )}

                  {/* Footer Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                    <div className="flex items-center space-x-3">
                      <span>Category: <strong className="text-slate-700">{getCategoryLabel(report.category)}</strong></span>
                      <span>&bull;</span>
                      <span>Reporter: <strong className="text-slate-700">{report.doctorName}</strong></span>
                    </div>

                    <div className="flex items-center space-x-2 text-[10px]">
                      <span>{new Date(report.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
