import React, { useState } from 'react';
import {
  User,
  PlusCircle,
  Upload,
  Eye,
  Activity,
  FileText,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  FileImage,
  Search,
  ArrowUpRight,
  Layers,
  Heart,
  Stethoscope,
  TestTube,
  Edit3,
  Trash2
} from 'lucide-react';
import { PatientProfile, PatientXrayScan, PatientImageRecord, DoctorProfile } from '../types';

interface HeroSectionProps {
  onStart: () => void;
  onOpenRegistration?: () => void;
  onDoctorLoginClick?: () => void;
  doctors?: DoctorProfile[];
  patients?: PatientProfile[];
  xrayScans?: PatientXrayScan[];
  totalVerifications?: number;
  activePatient?: PatientProfile | null;
  onSelectPatient?: (patient: PatientProfile) => void;
  onScanUploaded?: (scan: PatientXrayScan, img: PatientImageRecord) => void;
  onLaunchAnalysisForScan?: (scan: PatientXrayScan) => void;
  onDeleteScan?: (scanId: string) => void;
  onNavigateToTab?: (tab: string) => void;
  onRunAnalysis?: () => void;
  isAnalyzing?: boolean;
  onOpenUpdatePatientModal?: (patient: PatientProfile) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStart,
  onOpenRegistration,
  onDoctorLoginClick,
  doctors = [],
  patients = [],
  xrayScans = [],
  totalVerifications = 0,
  activePatient,
  onSelectPatient,
  onScanUploaded,
  onLaunchAnalysisForScan,
  onDeleteScan,
  onNavigateToTab,
  onRunAnalysis,
  isAnalyzing = false,
  onOpenUpdatePatientModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filter patients by search term
  const filteredPatients = (patients || []).filter((p) => {
    if (!p) return false;
    const q = (searchTerm || '').trim().toLowerCase();
    if (!q) return true;
    return (
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.patientId && p.patientId.toLowerCase().includes(q)) ||
      (p.gender && p.gender.toLowerCase().includes(q))
    );
  });

  // Calculate scans count per patient
  const getScansForPatient = (patientId: string) => {
    return xrayScans.filter((s) => s.patientId === patientId);
  };

  const activePatientScans = activePatient ? getScansForPatient(activePatient.patientId) : [];

  // Calculate risk level badge for a patient - remains BLANK/unassessed before scan upload unless prior diagnosis entered
  const getRiskCategory = (p: PatientProfile) => {
    const pScans = getScansForPatient(p.patientId);

    // If NO scans are uploaded for this patient:
    if (!pScans || pScans.length === 0) {
      if (p.priorDiagnosis && p.priorDiagnosis.trim()) {
        return {
          label: `Prior: ${p.priorDiagnosis}`,
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          badgeColor: 'bg-blue-500',
          dot: 'bg-blue-500',
          isBlank: false,
          isPriorDiagnosis: true
        };
      }
      return {
        label: '— (Unassessed)',
        color: 'bg-slate-50 text-slate-400 border-slate-200',
        badgeColor: 'bg-slate-300',
        dot: 'bg-slate-300',
        isBlank: true,
        isPriorDiagnosis: false
      };
    }

    // Confirmed AI radiological risk classification for scanned patients
    let riskPoints = 0;
    if (p.previousFracture) riskPoints += 2;
    if (p.parentHipFracture) riskPoints += 1.5;
    if (p.glucocorticoids) riskPoints += 1.5;
    if (p.currentSmoking) riskPoints += 1;
    if (p.age > 70) riskPoints += 1.5;
    else if (p.age > 60) riskPoints += 1;
    if (p.baselineBmd && p.baselineBmd < 0.65) riskPoints += 2;
    else if (p.baselineBmd && p.baselineBmd < 0.75) riskPoints += 1;

    if (riskPoints >= 4) {
      return {
        label: 'High Fracture Risk',
        color: 'bg-red-50 text-red-700 border-red-200',
        badgeColor: 'bg-red-500',
        dot: 'bg-red-500',
        isBlank: false,
        isPriorDiagnosis: false
      };
    }
    if (riskPoints >= 2) {
      return {
        label: 'Moderate Osteopenia',
        color: 'bg-amber-50 text-amber-700 border-amber-200',
        badgeColor: 'bg-amber-500',
        dot: 'bg-amber-500',
        isBlank: false,
        isPriorDiagnosis: false
      };
    }
    return {
      label: 'Normal Bone Density',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badgeColor: 'bg-emerald-500',
      dot: 'bg-emerald-500',
      isBlank: false,
      isPriorDiagnosis: false
    };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. PATIENT TABLE - THE FIRST THING ON THE DASHBOARD */}
      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Table Header with Search & Add Patient Button */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                <User className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Registered Patients Registry</h2>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Select any patient to activate their record, or click <span className="font-semibold text-[#2563EB]">Upload Scan</span> to ingest new X-rays.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:bg-white w-48 sm:w-56 transition-all font-medium"
              />
            </div>

            {/* Add Patient Button */}
            {onOpenRegistration && (
              <button
                onClick={onOpenRegistration}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-all shadow-sm shadow-blue-500/20 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Add Patient</span>
              </button>
            )}
          </div>
        </div>

        {/* Patients Table for Tablets/Desktop, Responsive Cards for Mobile Phones */}
        {filteredPatients.length > 0 ? (
          <div>
            {/* Mobile Cards View (sm/xs screens) */}
            <div className="block md:hidden divide-y divide-gray-100 p-3 space-y-3">
              {filteredPatients.map((p) => {
                const isSelected = activePatient?.patientId === p.patientId;
                const patientScans = getScansForPatient(p.patientId);
                const risk = getRiskCategory(p);

                return (
                  <div
                    key={p.patientId}
                    onClick={() => onSelectPatient && onSelectPatient(p)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-xs text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                            {p.patientId}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 mt-1">{p.name}</h4>
                        <p className="text-xs text-gray-500 capitalize mt-0.5">
                          {p.age} yrs • {p.gender} • BMI {p.bmi ? p.bmi : (p.weightKg && p.heightCm ? (p.weightKg / ((p.heightCm / 100) ** 2)).toFixed(1) : '—')}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${risk.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${risk.dot}`} />
                          <span>{risk.label}</span>
                        </span>
                        <div className="text-[10px] text-gray-500 font-mono mt-1">
                          {p.baselineBmd ? `${p.baselineBmd} g/cm²` : 'No baseline'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                      <span className="font-mono text-gray-500 text-[11px]">
                        {patientScans.length} {patientScans.length === 1 ? 'Scan' : 'Scans'} on file
                      </span>

                      <div className="flex items-center space-x-2">
                        {onOpenUpdatePatientModal && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenUpdatePatientModal(p);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-gray-50 text-gray-700 hover:text-blue-600 font-bold text-xs border border-gray-200"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectPatient) onSelectPatient(p);
                            if (onNavigateToTab) onNavigateToTab('upload');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center space-x-1 shadow-sm"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Upload Scan</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (md+ screens) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50/80 text-[11px] font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100">
                    <th className="py-3 px-4 font-semibold">Patient ID</th>
                    <th className="py-3 px-4 font-semibold">Patient Name</th>
                    <th className="py-3 px-4 font-semibold">Age / Gender</th>
                    <th className="py-3 px-4 font-semibold">BMI</th>
                    <th className="py-3 px-4 font-semibold">Risk Classification</th>
                    <th className="py-3 px-4 font-semibold">Baseline BMD</th>
                    <th className="py-3 px-4 font-semibold text-center">Attached Scans</th>
                    <th className="py-3 px-4 font-semibold text-right">Upload &amp; Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPatients.map((p) => {
                    const isSelected = activePatient?.patientId === p.patientId;
                    const patientScans = getScansForPatient(p.patientId);
                    const risk = getRiskCategory(p);

                    return (
                      <tr
                        key={p.patientId}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-blue-50/70 border-l-4 border-l-[#2563EB]'
                            : 'hover:bg-gray-50/80 cursor-pointer'
                        }`}
                      >
                        {/* Patient ID */}
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => onSelectPatient && onSelectPatient(p)}
                            className="font-mono font-bold text-[#2563EB] hover:underline flex items-center space-x-1 cursor-pointer"
                          >
                            <span>{p.patientId}</span>
                            {isSelected && (
                              <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                            )}
                          </button>
                        </td>

                        {/* Name */}
                        <td className="py-3.5 px-4 font-bold text-gray-900">
                          <div
                            onClick={() => onSelectPatient && onSelectPatient(p)}
                            className="cursor-pointer hover:text-[#2563EB] transition-colors"
                          >
                            {p.name}
                            {isSelected && (
                              <span className="ml-2 text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                                Active Record
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Age / Gender */}
                        <td className="py-3.5 px-4 text-gray-600 capitalize">
                          {p.age} yrs • {p.gender}
                        </td>

                        {/* BMI */}
                        <td className="py-3.5 px-4 font-mono text-gray-700">
                          {p.bmi ? p.bmi : (p.weightKg && p.heightCm ? (p.weightKg / ((p.heightCm / 100) ** 2)).toFixed(1) : '—')}
                        </td>

                        {/* Risk Classification */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${risk.color}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${risk.dot}`} />
                            <span>{risk.label}</span>
                          </span>
                        </td>

                        {/* Baseline BMD */}
                        <td className="py-3.5 px-4 font-mono font-medium text-gray-800">
                          {p.baselineBmd ? `${p.baselineBmd} g/cm²` : '—'}
                        </td>

                        {/* Scans Count */}
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono ${
                              patientScans.length > 0
                                ? 'bg-blue-100 text-[#2563EB]'
                                : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            {patientScans.length} {patientScans.length === 1 ? 'Scan' : 'Scans'}
                          </span>
                        </td>

                        {/* Upload Scan & Action Buttons */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            {/* Update Patient Details Button */}
                            {onOpenUpdatePatientModal && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenUpdatePatientModal(p);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-[#2563EB] font-bold text-xs flex items-center space-x-1 transition-all cursor-pointer border border-gray-200"
                                title={`Update details for ${p.name}`}
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Update</span>
                              </button>
                            )}

                            {/* Upload Scan Button next to each patient */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onSelectPatient) onSelectPatient(p);
                                if (onNavigateToTab) onNavigateToTab('upload');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#2563EB] hover:bg-[#2563EB] hover:text-white font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer shadow-xs border border-blue-200"
                              title={`Upload X-Ray scan for ${p.name}`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload Scan</span>
                            </button>

                            {/* Activate / Select Button */}
                            <button
                              onClick={() => onSelectPatient && onSelectPatient(p)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-gray-100 text-gray-700'
                                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'View Record'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-3xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto shadow-sm">
                <User className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-gray-800">
                {searchTerm ? `No patient matched "${searchTerm}"` : 'No registered patients yet'}
              </h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                {searchTerm
                  ? 'Try searching with a different name or patient ID.'
                  : 'Get started by registering your first patient to begin densitometry analysis and scan tracking.'}
              </p>
              {onOpenRegistration && !searchTerm && (
                <button
                  onClick={onOpenRegistration}
                  className="mt-2 px-5 py-2.5 rounded-2xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 cursor-pointer"
                >
                  + Add First Patient
                </button>
              )}
            </div>
          )}
      </section>

      {/* 2. ACTIVE PATIENT RECORD - HIGHLIGHTED FEATURE CARD */}
      <section className="bg-gradient-to-br from-[#1E4FD8] to-[#2E65F3] text-white rounded-3xl shadow-xl p-6 sm:p-8 relative overflow-hidden border border-blue-400/30">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-blue-900/30 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Header Banner: Active Patient Record in Focus */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/20">
            <div className="flex items-center space-x-3">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400"></span>
              </span>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Featured Clinical Focus
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Active Patient Record
                </h3>
              </div>
            </div>

            {/* Quick Switch Patient Selector */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-blue-200 font-medium hidden sm:inline">Switch Patient:</span>
              <select
                value={activePatient?.patientId || ''}
                onChange={(e) => {
                  const target = patients.find((p) => p.patientId === e.target.value);
                  if (target && onSelectPatient) onSelectPatient(target);
                }}
                className="bg-white/15 border border-white/30 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:bg-white/25 cursor-pointer font-semibold"
              >
                {patients.map((p) => (
                  <option key={p.patientId} value={p.patientId} className="text-gray-900 bg-white">
                    {p.name} ({p.patientId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activePatient ? (
            <div className="space-y-6">
              {/* Patient Core Summary Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Profile Identity Card */}
                <div className="md:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 flex flex-col justify-between space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold block">
                        Patient Identifier
                      </span>
                      <h4 className="text-lg font-black text-white mt-0.5">{activePatient.name}</h4>
                      <p className="font-mono text-xs text-blue-200">{activePatient.patientId}</p>
                    </div>
                    <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white border border-white/30">
                      <User className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15 text-xs">
                    <div>
                      <span className="text-blue-200 text-[10px] block uppercase font-semibold">Age / Sex</span>
                      <span className="font-bold text-white capitalize">{activePatient.age} yrs • {activePatient.gender}</span>
                    </div>
                    <div>
                      <span className="text-blue-200 text-[10px] block uppercase font-semibold">Body Mass Index</span>
                      <span className="font-bold text-white font-mono">
                        {activePatient.bmi ? activePatient.bmi : (activePatient.weightKg && activePatient.heightCm ? (activePatient.weightKg / ((activePatient.heightCm / 100) ** 2)).toFixed(1) : '—')}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons: Upload Scan & Update Details */}
                  <div className="space-y-2 pt-1">
                    <button
                      onClick={() => onNavigateToTab && onNavigateToTab('upload')}
                      className="w-full py-2.5 px-3 rounded-xl bg-white text-[#2563EB] hover:bg-blue-50 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload X-Ray for {activePatient.name}</span>
                    </button>

                    {onOpenUpdatePatientModal && (
                      <button
                        onClick={() => onOpenUpdatePatientModal(activePatient)}
                        className="w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-all border border-white/25 cursor-pointer"
                        title="Update patient clinical record and demographics"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Update Patient Details</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Densitometry & Bone Health Metrics */}
                <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* Baseline BMD Card */}
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
                        <span>Risk &amp; Scan Status</span>
                        <Activity className="w-4 h-4 text-cyan-300" />
                      </div>
                      <div className="mt-2 font-bold text-white">
                        {activePatientScans.length === 0 ? (
                          <div className="space-y-1">
                            <span className="text-xs px-2 py-0.5 rounded-md bg-white/20 text-white font-mono inline-block">
                              — Unassessed
                            </span>
                            <p className="text-[11px] text-blue-200 font-normal">
                              Official risk is blank until scan is uploaded.
                            </p>
                          </div>
                        ) : (
                          <div className="text-xl font-black font-mono">
                            {getRiskCategory(activePatient).label}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/15 text-[11px] text-blue-200">
                      {activePatientScans.length > 0 ? (
                        activePatient.baselineBmd ? (
                          <span>BMD: <strong className="text-white font-mono">{activePatient.baselineBmd} g/cm²</strong></span>
                        ) : (
                          <span>Scan uploaded, analysis ready</span>
                        )
                      ) : (
                        <span className="text-cyan-200">Awaiting X-Ray scan</span>
                      )}
                    </div>
                  </div>

                  {/* Fracture History & Clinical Risk Card */}
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
                        <span>Clinical Context</span>
                        <AlertTriangle className="w-4 h-4 text-amber-300" />
                      </div>
                      <div className="mt-2 space-y-1 text-xs">
                        {activePatient.priorDiagnosis && (
                          <div className="pb-1 mb-1 border-b border-white/15">
                            <span className="text-blue-200 text-[10px] block">Prior Diagnosis:</span>
                            <span className="font-bold text-cyan-200 text-[11px] truncate block">
                              {activePatient.priorDiagnosis}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-blue-200 text-[11px]">Prev Fracture:</span>
                          <span className={`font-bold ${activePatient.previousFracture ? 'text-amber-300' : 'text-emerald-300'}`}>
                            {activePatient.previousFracture ? 'Yes' : 'None'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-blue-200 text-[11px]">Parent Hip Fract:</span>
                          <span className={`font-bold ${activePatient.parentHipFracture ? 'text-amber-300' : 'text-emerald-300'}`}>
                            {activePatient.parentHipFracture ? 'Yes' : 'No'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-blue-200 text-[11px]">Glucocorticoids:</span>
                          <span className={`font-bold ${activePatient.glucocorticoids ? 'text-amber-300' : 'text-emerald-300'}`}>
                            {activePatient.glucocorticoids ? 'Active' : 'No'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Associated Scans Count & Status */}
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
                        <span>Attached Scans</span>
                        <FileImage className="w-4 h-4 text-cyan-300" />
                      </div>
                      <div className="text-2xl font-black text-white mt-2 font-mono">
                        {activePatientScans.length}
                        <span className="text-xs font-normal text-blue-200 ml-1">scans</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-white/15 flex items-center justify-between">
                      <span className="text-[11px] text-blue-200">Latest acquisition:</span>
                      <span className="text-xs font-bold text-white">
                        {activePatientScans.length > 0 ? 'Available' : 'Pending Upload'}
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Scans Strip for Active Patient */}
              {activePatientScans.length > 0 && (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                      Patient Scans Available for Densitometry Evaluation ({activePatientScans.length}):
                    </span>
                    <button
                      onClick={onStart}
                      className="text-cyan-300 hover:text-white font-bold text-xs flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Open in Visual Overlays Studio</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {activePatientScans.slice(0, 4).map((scan) => (
                      <div
                        key={scan.scanId}
                        onClick={() => {
                          if (onLaunchAnalysisForScan) onLaunchAnalysisForScan(scan);
                          else onStart();
                        }}
                        className="group p-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/20 transition-all cursor-pointer flex flex-col space-y-2 relative"
                      >
                        <div className="aspect-square rounded-lg bg-black overflow-hidden relative">
                          <img
                            src={scan.imageDataUrl}
                            alt={scan.imageId}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Eye className="w-6 h-6 text-white" />
                          </div>

                          {/* Delete Scan Option */}
                          {onDeleteScan && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`Delete scan ${scan.filename || scan.imageId}?`)) {
                                  onDeleteScan(scan.scanId);
                                }
                              }}
                              className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-red-600/80 hover:bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 cursor-pointer shadow-sm"
                              title="Delete this scan image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white truncate">{scan.filename || scan.imageId}</p>
                          <p className="text-[10px] text-blue-200 capitalize font-mono">
                            {scan.bodyRegion.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Action Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/20">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={onStart}
                    className="px-4 py-2 rounded-xl bg-white text-[#2563EB] hover:bg-blue-50 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Launch Visual Overlays</span>
                  </button>

                  {onNavigateToTab && (
                    <button
                      onClick={() => onNavigateToTab('metrics')}
                      className="px-4 py-2 rounded-xl bg-cyan-400 text-gray-900 hover:bg-cyan-300 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>View Metrics Analysis</span>
                    </button>
                  )}

                  {onNavigateToTab && (
                    <button
                      onClick={() => onNavigateToTab('report')}
                      className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Radiology Report</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={() => onNavigateToTab && onNavigateToTab('upload')}
                  className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer border border-white/30"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Scan for {activePatient.name}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Empty State if no patient is active */
            <div className="p-8 text-center space-y-4 bg-white/10 rounded-2xl border border-white/20">
              <User className="w-12 h-12 text-blue-200 mx-auto" />
              <div>
                <h4 className="text-lg font-bold text-white">No Active Patient Selected</h4>
                <p className="text-xs text-blue-100 mt-1 max-w-md mx-auto">
                  Select a patient record from the registry table above to inspect their clinical profile and start scan evaluation.
                </p>
              </div>
              {onOpenRegistration && (
                <button
                  onClick={onOpenRegistration}
                  className="px-5 py-2.5 rounded-xl bg-white text-[#2563EB] font-bold text-xs hover:bg-blue-50 transition-all shadow-md cursor-pointer inline-flex items-center space-x-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Register New Patient</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

    </div>
  );
};
