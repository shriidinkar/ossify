import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  UserPlus,
  Menu,
  ChevronDown,
  Lock,
  Stethoscope,
  LogOut,
  ShieldCheck,
  User,
  KeyRound,
  Image as ImageIcon,
  X,
  ArrowRight,
  UserCog,
  LayoutDashboard,
  Eye,
  FileText,
  Activity,
  Upload,
  CheckCircle2,
  MessageSquare,
  Layers,
  LifeBuoy
} from 'lucide-react';
import { Logo } from './Logo';
import { DoctorProfile, PatientProfile } from '../types';
import { ResetPasswordModal } from './ResetPasswordModal';
import { DoctorProfileModal } from './DoctorProfileModal';

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  apiStatus?: 'connected' | 'error' | 'loading';
  onMenuClick?: () => void;
  onOpenRegistration?: () => void;
  currentDoctor?: DoctorProfile | null;
  onDoctorLogout?: () => void;
  onDoctorLoginClick?: () => void;
  onDoctorProfileUpdated?: (doctor: DoctorProfile) => void;
  onSelectPatientId?: (patientId: string) => void;
  onSelectScanImageId?: (imageId: string) => void;
  activePatient?: PatientProfile | null;
  patients?: PatientProfile[];
  onSelectPatient?: (patient: PatientProfile) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab = 'studio',
  setActiveTab,
  onMenuClick,
  onOpenRegistration,
  currentDoctor,
  onDoctorLogout,
  onDoctorLoginClick,
  onDoctorProfileUpdated,
  onSelectPatientId,
  onSelectScanImageId,
  activePatient,
  patients = [],
  onSelectPatient
}) => {
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Live Search Bar State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    patients: any[];
    scans: any[];
    feedbacks: any[];
    totalMatches: number;
  }>({ patients: [], scans: [], feedbacks: [], totalMatches: 0 });
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const doctorDropdownRef = useRef<HTMLDivElement | null>(null);
  const patientDropdownRef = useRef<HTMLDivElement | null>(null);
  const notifDropdownRef = useRef<HTMLDivElement | null>(null);


  // Debounced search query with local in-memory fallback
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchResults({ patients: [], scans: [], feedbacks: [], totalMatches: 0 });
      setShowSearchDropdown(false);
      return;
    }

    // Instant local filtering
    const localMatchedPatients = (patients || []).filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.patientId && p.patientId.toLowerCase().includes(q)) ||
      (p.priorDiagnosis && p.priorDiagnosis.toLowerCase().includes(q))
    );

    setSearchResults({
      patients: localMatchedPatients,
      scans: [],
      feedbacks: [],
      totalMatches: localMatchedPatients.length
    });
    setShowSearchDropdown(true);

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          const patientsList = Array.isArray(data.patients)
            ? data.patients
            : Array.isArray(data.results?.patients)
            ? data.results.patients
            : localMatchedPatients;
          const scansList = Array.isArray(data.scans)
            ? data.scans
            : Array.isArray(data.results?.scans)
            ? data.results.scans
            : [];
          const feedbacksList = Array.isArray(data.feedbacks)
            ? data.feedbacks
            : Array.isArray(data.results?.feedbacks)
            ? data.results.feedbacks
            : [];
          const totalMatches = typeof data.totalMatches === 'number'
            ? data.totalMatches
            : patientsList.length + scansList.length + feedbacksList.length;

          setSearchResults({
            patients: patientsList,
            scans: scansList,
            feedbacks: feedbacksList,
            totalMatches
          });
        }
      } catch (err) {
        console.warn('Search query failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery, patients]);

  // Click outside listener for all dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setShowSearchDropdown(false);
      }
      if (doctorDropdownRef.current && !doctorDropdownRef.current.contains(target)) {
        setShowDoctorDropdown(false);
      }
      if (patientDropdownRef.current && !patientDropdownRef.current.contains(target)) {
        setShowPatientDropdown(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPatient = (patientId: string) => {
    const p = (patients || []).find(pt => pt.patientId === patientId) ||
      (searchResults.patients || []).find(pt => pt.patientId === patientId);
    if (p && onSelectPatient) onSelectPatient(p);
    if (onSelectPatientId) onSelectPatientId(patientId);
    setShowSearchDropdown(false);
    setSearchQuery('');
    if (setActiveTab) setActiveTab('diagnosis');
  };

  const handleSelectScan = (patientId: string, imageId: string) => {
    const p = (patients || []).find(pt => pt.patientId === patientId) ||
      (searchResults.patients || []).find(pt => pt.patientId === patientId);
    if (p && onSelectPatient) onSelectPatient(p);
    if (onSelectPatientId) onSelectPatientId(patientId);
    if (onSelectScanImageId) onSelectScanImageId(imageId);
    setShowSearchDropdown(false);
    setSearchQuery('');
    if (setActiveTab) setActiveTab('diagnosis');
  };

  const clinicalNavTabs = [
    { id: 'studio', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Scan', icon: Upload },
    { id: 'report', label: 'Overall Diagnosis', icon: FileText },
    { id: 'diagnosis', label: 'Overall Heatmap', icon: Eye },
    { id: 'inferences', label: 'Doctor Correction', icon: Layers },
    { id: 'doctor_comments', label: 'Doctor Comments', icon: MessageSquare },
    { id: 'report_bug', label: 'Clinical Feedback', icon: LifeBuoy },
    { id: 'metrics', label: 'Metrics Analysis', icon: Activity }
  ];

  const navTabs = clinicalNavTabs;

  return (
    <>
      <header className="h-16 border-b border-slate-200/80 bg-white sticky top-0 z-40 shadow-xs px-3 sm:px-6 flex items-center touch-manipulation">
        <div className="w-full max-w-[1680px] 2xl:max-w-[1920px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left Section: Mobile Menu + Brand Logo */}
        <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="min-w-[42px] min-h-[42px] p-2 rounded-xl text-slate-700 bg-slate-50 hover:bg-slate-100 hover:text-blue-600 active:scale-95 transition-all cursor-pointer flex items-center justify-center space-x-1.5 border border-slate-200/80 shadow-2xs touch-manipulation"
              title="Toggle Navigation Menu"
              aria-label="Toggle navigation drawer"
            >
              <Menu className="w-5 h-5 text-slate-700" />
              <span className="text-xs font-semibold hidden md:inline">Menu</span>
            </button>
          )}

          <div
            onClick={() => setActiveTab?.('studio')}
            className="cursor-pointer hover:opacity-90 transition-opacity flex items-center"
            title="ossify.ai Clinical Radiology"
          >
            <Logo size="md" variant="blue" />
          </div>
        </div>

        {/* Center-Left Section: Universal Live Search (Hidden on tiny screens unless toggled) */}
        <div ref={searchContainerRef} className={`relative flex items-center flex-1 transition-all ${
          isMobileSearchOpen
            ? 'absolute inset-x-3 top-2 z-50 bg-white p-1 rounded-2xl shadow-xl border border-blue-200'
            : 'hidden sm:flex max-w-[180px] sm:max-w-xs md:max-w-sm'
        }`}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchResults.patients && searchResults.patients.length > 0) {
                handleSelectPatient(searchResults.patients[0].patientId);
                setIsMobileSearchOpen(false);
              } else if (searchResults.scans && searchResults.scans.length > 0) {
                handleSelectScan(searchResults.scans[0].patientId, searchResults.scans[0].imageId || searchResults.scans[0].scanId);
                setIsMobileSearchOpen(false);
              }
            }}
            className="flex items-center space-x-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5 w-full focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-xs transition-all"
          >
            <Search className={`w-3.5 h-3.5 shrink-0 ${isSearching ? 'text-blue-500 animate-spin' : 'text-slate-400'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim() && setShowSearchDropdown(true)}
              placeholder="Search patients, scans, records..."
              className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full font-medium"
              autoFocus={isMobileSearchOpen}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchDropdown(false);
                }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {isMobileSearchOpen && (
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(false)}
                className="sm:hidden text-xs font-semibold text-blue-600 px-2 py-1 bg-blue-50 rounded-lg cursor-pointer"
              >
                Done
              </button>
            )}
          </form>

          {/* Instant Search Results Dropdown */}
          {showSearchDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in max-h-96 overflow-y-auto">
              <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span>Clinical Registry Matches</span>
                <span className="font-mono text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                  {searchResults.totalMatches || 0} found
                </span>
              </div>

              {(searchResults.totalMatches === 0 || (!searchResults.patients?.length && !searchResults.scans?.length)) && !isSearching && (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching patients or X-ray scans for "{searchQuery}".
                </div>
              )}

              {/* Patients Search Results */}
              {(searchResults.patients?.length ?? 0) > 0 && (
                <div className="p-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 flex items-center space-x-1">
                    <User className="w-3 h-3 text-blue-600" />
                    <span>Patients ({searchResults.patients.length})</span>
                  </div>
                  {searchResults.patients.map((p, idx) => (
                    <button
                      key={p.patientId || `patient-search-${idx}`}
                      onClick={() => handleSelectPatient(p.patientId)}
                      className="w-full text-left p-2 rounded-xl hover:bg-blue-50/80 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 flex items-center space-x-2">
                          <span>{p.name || 'Unnamed Patient'}</span>
                          <span className="text-[10px] font-mono bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded font-bold">
                            {p.patientId}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Age: {p.age ?? 'N/A'} | {p.gender || 'N/A'} | BMI: {p.bmi || '22.0'}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                    </button>
                  ))}
                </div>
              )}

              {/* Scans Search Results */}
              {(searchResults.scans?.length ?? 0) > 0 && (
                <div className="p-2 border-t border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 flex items-center space-x-1">
                    <ImageIcon className="w-3 h-3 text-purple-600" />
                    <span>X-Ray Scans ({searchResults.scans.length})</span>
                  </div>
                  {searchResults.scans.map((s, idx) => (
                    <button
                      key={s.imageId || s.scanId || `scan-search-${idx}`}
                      onClick={() => handleSelectScan(s.patientId, s.imageId || s.scanId)}
                      className="w-full text-left p-2 rounded-xl hover:bg-purple-50/80 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-800 flex items-center space-x-2">
                          <span>{s.filename || 'DEXA Scan'}</span>
                          <span className="text-[10px] font-mono bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded font-bold">
                            Pt: {s.patientId || 'N/A'}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {s.imageId || s.scanId} | Region: {s.bodyRegion ? s.bodyRegion.replace('_', ' ') : 'hip'}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-purple-600 transition-colors" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center Main Nav Tabs (Desktop) - Icons Only as requested */}
        <nav className="hidden lg:flex items-center space-x-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/60 shadow-inner">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab?.(tab.id)}
                className={`p-2 sm:p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
                title={tab.label}
                aria-label={tab.label}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              </button>
            );
          })}


        </nav>

        {/* Right Section: Active Patient Pill + Add Patient Button + Doctor Profile */}
        <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
          
          {/* Mobile Search Toggle Icon */}
          <button
            type="button"
            onClick={() => setIsMobileSearchOpen(prev => !prev)}
            className="sm:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center border border-slate-200/80"
            title="Search patients and records"
            aria-label="Toggle search input"
          >
            <Search className="w-4 h-4 text-slate-600" />
          </button>

          {/* Active Patient Indicator Pill (Dropdown Switcher) */}
          {activePatient && (
            <div ref={patientDropdownRef} className="relative hidden sm:block">
              <button
                onClick={() => setShowPatientDropdown(!showPatientDropdown)}
                className="flex items-center space-x-2 px-2.5 py-1.5 bg-blue-50/90 hover:bg-blue-100/90 text-blue-700 rounded-xl border border-blue-200/80 text-xs font-semibold transition-all cursor-pointer"
                title="Click to switch active patient"
              >
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                <span className="truncate max-w-[110px] font-bold">{activePatient.name}</span>
                <span className="font-mono text-[10px] bg-blue-200/70 text-blue-800 px-1.5 py-0.5 rounded font-bold">
                  {activePatient.patientId}
                </span>
                <ChevronDown className="w-3 h-3 text-blue-500 shrink-0" />
              </button>

              {/* Patient Switcher Dropdown */}
              {showPatientDropdown && patients.length > 0 && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-fade-in max-h-72 overflow-y-auto">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1.5 flex items-center justify-between">
                    <span>Switch Active Patient</span>
                    <span className="font-mono text-[10px] text-blue-600">{patients.length} registered</span>
                  </div>
                  {patients.map((p) => {
                    const isSelected = p.patientId === activePatient.patientId;
                    return (
                      <button
                        key={p.patientId}
                        onClick={() => {
                          if (onSelectPatient) onSelectPatient(p);
                          if (onSelectPatientId) onSelectPatientId(p.patientId);
                          setShowPatientDropdown(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="truncate">
                          <div className="font-bold truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{p.patientId} • {p.age}y / {p.gender}</div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Quick Register Patient Button */}
          {onOpenRegistration && (
            <button
              onClick={onOpenRegistration}
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold flex items-center space-x-1.5 transition-all border border-blue-200/80 cursor-pointer shadow-2xs whitespace-nowrap"
              title="Add a new patient record"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">+ Patient</span>
            </button>
          )}

          {/* Notification Bell */}
          <div ref={notifDropdownRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-fade-in text-xs space-y-2">
                <div className="font-bold text-slate-900 flex items-center justify-between pb-2 border-b border-slate-100">
                  <span>Clinical Alerts</span>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold">Live</span>
                </div>
                <div className="p-2 bg-blue-50/60 rounded-xl text-slate-700 space-y-1">
                  <p className="font-semibold text-blue-900 text-[11px]">System Ready</p>
                  <p className="text-[10px] text-slate-600">Clinical densitometry analysis engine calibrated and active.</p>
                </div>
                {activePatient && (
                  <div className="p-2 bg-slate-50 rounded-xl text-slate-700 space-y-1">
                    <p className="font-semibold text-slate-900 text-[11px]">Active Session</p>
                    <p className="text-[10px] text-slate-600">Patient {activePatient.name} selected for densitometry evaluation.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Authenticated Doctor Profile Section */}
          {currentDoctor ? (
            <div ref={doctorDropdownRef} className="relative">
              <button
                onClick={() => setShowDoctorDropdown(!showDoctorDropdown)}
                className="flex items-center space-x-2 pl-2 border-l border-slate-200 text-left cursor-pointer p-1 rounded-xl hover:bg-slate-50 transition-colors"
                aria-label="Doctor Profile Menu"
              >
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-xs overflow-hidden flex items-center justify-center shrink-0">
                    {currentDoctor.imageUrl ? (
                      <img
                        src={currentDoctor.imageUrl}
                        alt={currentDoctor.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-[11px] text-white font-bold">
                        {currentDoctor.name.replace('Dr. ', '').charAt(0) || 'D'}
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>

                <div className="hidden md:block leading-tight">
                  <div className="text-xs font-bold text-slate-900 flex items-center space-x-1">
                    <span className="truncate max-w-[120px]">{currentDoctor.name}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </div>
                  <div className="text-[10px] text-blue-600 font-semibold font-mono">
                    {currentDoctor.doctorId}
                  </div>
                </div>
              </button>

              {/* Doctor Dropdown Menu */}
              {showDoctorDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-fade-in">
                  <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-100 shrink-0">
                      {currentDoctor.imageUrl ? (
                        <img src={currentDoctor.imageUrl} alt={currentDoctor.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-blue-600 text-sm">
                          {currentDoctor.name.replace('Dr. ', '').charAt(0) || 'D'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentDoctor.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{currentDoctor.title}</p>
                      <p className="text-[10px] font-mono text-blue-600 font-semibold">{currentDoctor.doctorId}</p>
                      {currentDoctor.email && (
                        <p className="text-[10px] text-slate-400 truncate">{currentDoctor.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    <button
                      onClick={() => {
                        setShowDoctorDropdown(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="w-full px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors flex items-center space-x-2 cursor-pointer font-medium"
                    >
                      <UserCog className="w-3.5 h-3.5 text-blue-600" />
                      <span>Doctor Profile &amp; Details</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowDoctorDropdown(false);
                        setIsResetPasswordModalOpen(true);
                      }}
                      className="w-full px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors flex items-center space-x-2 cursor-pointer font-medium"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                      <span>Reset Password</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowDoctorDropdown(false);
                        if (onDoctorLoginClick) onDoctorLoginClick();
                        else if (setActiveTab) setActiveTab('login');
                      }}
                      className="w-full px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors flex items-center space-x-2 cursor-pointer font-medium"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Switch Doctor Account</span>
                    </button>


                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setShowDoctorDropdown(false);
                        if (onDoctorLogout) onDoctorLogout();
                      }}
                      className="w-full px-2.5 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 rounded-xl font-semibold transition-colors flex items-center space-x-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                if (onDoctorLoginClick) onDoctorLoginClick();
                else if (setActiveTab) setActiveTab('login');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Doctor Login</span>
            </button>
          )}
        </div>
        </div>
      </header>

      {/* Doctor Profile Details & Edit Modal */}
      <DoctorProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        doctor={currentDoctor || null}
        onDoctorUpdated={(updated) => {
          if (onDoctorProfileUpdated) onDoctorProfileUpdated(updated);
        }}
        onOpenResetPassword={() => setIsResetPasswordModalOpen(true)}
      />

      {/* Profile Reset Password Modal */}
      <ResetPasswordModal
        isOpen={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        doctor={currentDoctor}
      />
    </>
  );
};
