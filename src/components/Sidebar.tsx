import React from 'react';
import { BodyRegion, OverlayMode, Colormap, PatientProfile, DoctorProfile } from '../types';
import { Logo } from './Logo';
import {
  LayoutDashboard,
  UserPlus,
  Image as ImageIcon,
  Eye,
  Activity,
  ShieldCheck,
  FileText,
  Layers,
  Sparkles,
  RefreshCw,
  ChevronRight,
  Sliders,
  LogOut,
  Lock,
  Stethoscope,
  UserCheck,
  MessageSquare,
  LifeBuoy
} from 'lucide-react';

interface SidebarProps {
  patients: PatientProfile[];
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
  onLoadSample: (sampleId: string) => void;
  sampleScans: { id: string; title: string; bodyRegion: BodyRegion }[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenRegistration?: () => void;
  onClearDatabase?: () => void;
  onClose?: () => void;
  currentDoctor?: DoctorProfile | null;
  onDoctorLogout?: () => void;
  onOpenDoctorProfile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  patients,
  selectedPatientId,
  setSelectedPatientId,
  onRunAnalysis,
  isAnalyzing,
  onLoadSample,
  sampleScans,
  activeTab,
  setActiveTab,
  onOpenRegistration,
  onClose,
  currentDoctor,
  onDoctorLogout,
  onOpenDoctorProfile
}) => {
  const currentPatient = patients.find(p => p.patientId === selectedPatientId);

  const navItems: { id: string; label: string; icon: React.FC<any>; isProtected?: boolean }[] = [
    { id: 'studio', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Scan', icon: ImageIcon },
    { id: 'report', label: 'Overall Diagnosis', icon: FileText },
    { id: 'diagnosis', label: 'Overall Heatmap', icon: Eye },
    { id: 'inferences', label: 'Doctor Correction & Flagging', icon: Layers },
    { id: 'doctor_comments', label: 'Doctor Comments', icon: MessageSquare },
    { id: 'report_bug', label: 'Clinical Feedback', icon: LifeBuoy },
    { id: 'metrics', label: 'Metrics Analysis', icon: Activity },
    { id: 'register', label: 'Add Patient', icon: UserPlus },
    { id: 'login', label: 'Doctor Account', icon: Stethoscope },
  ];

  return (
    <aside className="w-full lg:w-72 h-full max-h-screen overflow-y-auto overscroll-contain touch-pan-y bg-[#2E65F3] text-white p-5 shrink-0 flex flex-col justify-between space-y-6 shadow-xl">
      <div className="space-y-6">
        {/* Sidebar Brand Top */}
        <div className="flex items-center justify-between pb-3 border-b border-white/15">
          <Logo size="md" variant="white" />
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden min-w-[36px] min-h-[36px] text-white/90 hover:text-white flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all cursor-pointer font-bold text-sm"
              aria-label="Close navigation menu"
            >
              ✕
            </button>
          )}
        </div>

        {/* 1. Main Navigation Menu */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold px-3 block">
            Navigation Menu
          </span>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onClose) onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#2E65F3] shadow-md font-bold'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#2E65F3]' : 'text-blue-200'}`} />
                  <span>{item.label}</span>
                </div>
                {item.isProtected && (
                  <Lock className={`w-3 h-3 ${isActive ? 'text-[#2E65F3]' : 'text-amber-300'}`} />
                )}
              </button>
            );
          })}

          {/* Quick Register Patient Button in Sidebar */}
          {onOpenRegistration && (
            <button
              onClick={() => {
                onOpenRegistration();
                if (onClose) onClose();
              }}
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-blue-100 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-blue-200" />
              <span>Register Patient</span>
            </button>
          )}
        </div>

        {/* Active Patient Selection Card */}
        <div className="bg-white/10 p-3.5 rounded-2xl border border-white/20 backdrop-blur-xs space-y-2.5">
          <span className="text-[10px] uppercase text-blue-200 font-mono font-bold block">
            Active Patient Record
          </span>
          <select
            id="sidebar-patient-select"
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-full bg-[#1E4FD8] border border-blue-400/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white font-medium cursor-pointer"
          >
            {patients.length === 0 ? (
              <option value="">No patients registered</option>
            ) : (
              patients.map(p => (
                <option key={p.patientId} value={p.patientId}>
                  {p.name} ({p.patientId})
                </option>
              ))
            )}
          </select>

          {currentPatient && (
            <div className="grid grid-cols-2 gap-2 text-xs pt-1.5 border-t border-white/15">
              <div>
                <span className="text-blue-200 text-[10px] block font-mono">AGE / SEX</span>
                <span className="text-white font-bold">{currentPatient.age} / <span className="capitalize">{currentPatient.gender}</span></span>
              </div>
              <div>
                <span className="text-blue-200 text-[10px] block font-mono">BMI</span>
                <span className="text-white font-bold">{currentPatient.bmi}</span>
              </div>
            </div>
          )}
        </div>

            {/* Primary Action Button */}
            <button
              id="sidebar-run-analysis-btn"
              onClick={onRunAnalysis}
              disabled={isAnalyzing}
              className="w-full py-3 px-4 bg-white hover:bg-blue-50 text-[#2E65F3] rounded-2xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-900/30 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#2E65F3]" />
                  <span>Analyzing Density...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#2E65F3]" />
                  <span>Run Scan Analysis</span>
                </>
              )}
            </button>
        </div>

      {/* Footer Doctor Session & Actions */}
      <div className="pt-4 border-t border-white/15 space-y-3">
        {currentDoctor ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 transition-colors">
            <div
              onClick={onOpenDoctorProfile}
              className="flex items-center space-x-2 min-w-0 flex-1 cursor-pointer"
              title="Click to view & edit Doctor Profile details"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden bg-white/20 shrink-0 border border-white/30">
                {currentDoctor.imageUrl ? (
                  <img src={currentDoctor.imageUrl} alt={currentDoctor.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-white">
                    {currentDoctor.name.charAt(3) || 'D'}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-white truncate hover:underline">{currentDoctor.name}</p>
                <p className="text-[9px] text-blue-200 font-mono">Profile Details &gt;</p>
              </div>
            </div>
            {onDoctorLogout && (
              <button
                onClick={onDoctorLogout}
                className="p-1 text-blue-200 hover:text-white rounded hover:bg-white/10 transition-colors ml-1"
                title="Log Out of Doctor Account"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={() => {
              setActiveTab('login');
              if (onClose) onClose();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer border border-white/20"
          >
            <Stethoscope className="w-3.5 h-3.5 text-blue-200" />
            <span>Doctor Sign-In</span>
          </button>
        )}

        <div className="flex items-center justify-between text-[11px] text-blue-200">
          <span>DXA Clinical Portal</span>
        </div>
      </div>
    </aside>
  );
};
