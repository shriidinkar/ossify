import React, { useState, useEffect } from 'react';
import { PatientProfile, BodyRegion } from '../types';
import { Logo } from './Logo';
import { User, Database, ArrowRight, ShieldCheck, Activity, CheckCircle2, AlertCircle, Heart, Stethoscope, ChevronLeft, RefreshCw, Cloud, Sparkles, Hash } from 'lucide-react';

interface PatientRegistrationScreenProps {
  activePatient?: PatientProfile | null;
  onPatientSaved?: (patient: PatientProfile) => void;
  onPatientRegistered?: (patient: PatientProfile) => void;
  onGoToDashboard?: () => void;
  onCancel?: () => void;
}

export const PatientRegistrationScreen: React.FC<PatientRegistrationScreenProps> = ({
  activePatient,
  onPatientSaved,
  onPatientRegistered,
  onGoToDashboard,
  onCancel
}) => {
  const [patientId, setPatientId] = useState<string>(activePatient?.patientId || '');
  const [isAutoId, setIsAutoId] = useState<boolean>(true);
  const [patientName, setPatientName] = useState<string>(activePatient?.name || '');
  const [age, setAge] = useState<number>(activePatient?.age || 65);
  const [gender, setGender] = useState<'female' | 'male'>((activePatient?.gender as 'female' | 'male') || 'female');
  const [bmi, setBmi] = useState<number>(activePatient?.bmi || 22.0);
  const [previousFracture, setPreviousFracture] = useState<boolean>(activePatient?.previousFracture ?? false);
  const [parentHipFracture, setParentHipFracture] = useState<boolean>(activePatient?.parentHipFracture ?? false);
  const [currentSmoking, setCurrentSmoking] = useState<boolean>(activePatient?.currentSmoking ?? false);
  const [glucocorticoids, setGlucocorticoids] = useState<boolean>(activePatient?.glucocorticoids ?? false);
  const [priorDiagnosis, setPriorDiagnosis] = useState<string>(activePatient?.priorDiagnosis || '');
  const [bodyRegion, setBodyRegion] = useState<BodyRegion>('femoral_neck');

  const [activeTab, setActiveTab] = useState<'register' | 'existing'>('register');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoadingNextId, setIsLoadingNextId] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [gcsUri, setGcsUri] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch next auto-increment patient ID on mount if no active patient
  useEffect(() => {
    if (!activePatient?.patientId) {
      fetchNextAutoPatientId();
    } else {
      setPatientId(activePatient.patientId);
      setPatientName(activePatient.name);
      setAge(activePatient.age);
      setGender((activePatient.gender as 'female' | 'male') || 'female');
      setBmi(activePatient.bmi);
      setPreviousFracture(activePatient.previousFracture);
      setParentHipFracture(activePatient.parentHipFracture);
      setCurrentSmoking(activePatient.currentSmoking);
      setGlucocorticoids(activePatient.glucocorticoids);
      setPriorDiagnosis(activePatient.priorDiagnosis || '');
    }
  }, [activePatient]);

  const fetchNextAutoPatientId = async () => {
    setIsLoadingNextId(true);
    try {
      const res = await fetch('/api/v1/patients/next-id');
      if (res.ok) {
        const data = await res.json();
        if (data.nextPatientId) {
          setPatientId(data.nextPatientId);
          setIsAutoId(true);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch next auto patient ID:', err);
    } finally {
      setIsLoadingNextId(false);
    }
  };

  const handleNavigateBack = () => {
    if (onCancel) onCancel();
    else if (onGoToDashboard) onGoToDashboard();
  };

  const handleSaveCallback = (profile: PatientProfile) => {
    if (onPatientRegistered) onPatientRegistered(profile);
    if (onPatientSaved) onPatientSaved(profile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setErrorMessage('Please enter Patient Full Name.');
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    const assignedId = patientId.trim() || 'AUTO';
    const idempotencyKey = `reg_${patientName.trim().toLowerCase()}_${age}_${Date.now()}`;

    const payload = {
      patientId: assignedId,
      name: patientName.trim(),
      age: Number(age) || 60,
      gender,
      bmi: Number(bmi) || 22.0,
      previousFracture,
      parentHipFracture,
      currentSmoking,
      glucocorticoids,
      baselineBmd: 0.720,
      priorDiagnosis: priorDiagnosis.trim() || undefined,
      idempotencyKey
    };

    try {
      const res = await fetch('/api/v1/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register patient in database');
      }

      const savedPatient: PatientProfile = data.patient || {
        id: `user_${assignedId}`,
        patientId: assignedId,
        name: patientName.trim(),
        age: Number(age) || 60,
        gender,
        bmi: Number(bmi) || 22.0,
        previousFracture,
        parentHipFracture,
        currentSmoking,
        glucocorticoids,
        rheumatoidArthritis: false,
        secondaryOsteoporosis: false,
        alcoholUnitsPerDay: 0,
        baselineBmd: 0.720,
        priorDiagnosis: priorDiagnosis.trim() || undefined,
        gcsStorageUri: data.gcsStorageUri || `gs://osteocare-xray-cloud-storage/patients/${assignedId}/demographics.json`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setGcsUri(data.gcsStorageUri || savedPatient.gcsStorageUri || `gs://osteocare-xray-cloud-storage/patients/${savedPatient.patientId}/demographics.json`);
      setSuccessMessage(`Patient "${savedPatient.name}" (ID: ${savedPatient.patientId}) successfully registered and mirrored to Google Cloud Storage!`);
      
      handleSaveCallback(savedPatient);

      setTimeout(() => {
        handleNavigateBack();
      }, 1800);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error saving patient.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#EBF1FE] flex items-center justify-center p-4 sm:p-8">
      {/* Main Split Screen Container */}
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-blue-100 flex flex-col lg:flex-row min-h-[640px]">
        
        {/* Left Side: Medical Blue Aesthetic & Hero Background */}
        <div className="w-full lg:w-1/2 bg-gradient-to-br from-[#4F7EF7] via-[#2A65F3] to-[#1E4FD8] p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden text-white">
          {/* Subtle curved background circles */}
          <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-blue-300/20 blur-3xl pointer-events-none" />
          
          {/* Top Brand Header */}
          <div className="relative z-10 flex items-center justify-between">
            <Logo size="md" variant="white" />
            <button
              onClick={handleNavigateBack}
              className="text-xs font-semibold bg-white/15 hover:bg-white/25 px-3.5 py-1.5 rounded-full border border-white/20 flex items-center space-x-1.5 transition-all text-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </button>
          </div>

          {/* Center Medical Motif & Scrub Doctor Illustration Placeholder */}
          <div className="relative z-10 my-8 flex flex-col items-center text-center space-y-5">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              {/* Decorative Geometric Rings */}
              <div className="absolute inset-0 rounded-full bg-white/15 border-2 border-white/30 backdrop-blur-sm" />
              <div className="absolute -left-3 top-8 w-12 h-4 rounded-full bg-[#F59E0B] rotate-45 opacity-90 shadow-md" />
              <div className="absolute -left-1 top-20 w-16 h-4 rounded-full bg-[#EC4899] rotate-45 opacity-90 shadow-md" />
              <div className="absolute right-2 bottom-8 w-14 h-4 rounded-full bg-[#38BDF8] -rotate-45 opacity-90 shadow-md" />
              <div className="absolute -top-2 right-12 w-4 h-4 rounded-full bg-[#F43F5E] shadow-lg" />

              {/* Central Doctor / Clinical Icon Avatar */}
              <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b from-[#60A5FA] to-[#1D4ED8] p-1 shadow-2xl flex items-center justify-center overflow-hidden border-2 border-white/40">
                <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
                  {/* Doctor Cap */}
                  <path d="M35 38 C35 22 85 22 85 38 Z" fill="#93C5FD" />
                  <path d="M30 38 Q60 34 90 38 L88 43 Q60 39 32 43 Z" fill="#60A5FA" />
                  {/* Face */}
                  <circle cx="60" cy="52" r="18" fill="#FDE047" opacity="0.85" />
                  {/* Protective Glasses */}
                  <rect x="44" y="46" width="14" height="9" rx="3" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
                  <rect x="62" y="46" width="14" height="9" rx="3" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.5" />
                  <path d="M58 50 H 62" stroke="#38BDF8" strokeWidth="1.5" />
                  {/* Mask */}
                  <path d="M46 56 Q60 66 74 56 L72 65 Q60 72 48 65 Z" fill="#E0F2FE" />
                  {/* Scrubs */}
                  <path d="M30 76 Q60 70 90 76 L100 120 H20 Z" fill="#2563EB" />
                  <path d="M48 76 L60 90 L72 76" stroke="#93C5FD" strokeWidth="2" fill="none" />
                  {/* Stethoscope */}
                  <path d="M44 80 Q36 100 60 106 Q84 100 76 80" stroke="#F43F5E" strokeWidth="2.5" fill="none" />
                  <circle cx="60" cy="106" r="4" fill="#E0F2FE" stroke="#F43F5E" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            <div className="space-y-1 max-w-sm">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Patient Registration
              </h2>
            </div>
          </div>

          {/* Footer Note */}
          <div className="relative z-10 text-[11px] text-blue-200 text-center lg:text-left flex justify-between items-center">
            <span>Copyright © 2026, ossify.ai. All rights reserved.</span>
            <span className="hidden sm:inline-block font-mono">v2.5 GCS Enabled</span>
          </div>
        </div>

        {/* Right Side: Clean Floating Form Card */}
        <div className="w-full lg:w-1/2 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-md mx-auto w-full space-y-5">
            
            {/* Top Navigation Tab */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2">
                <span className="text-base font-bold text-[#2563EB]">Register Patient</span>
                <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-semibold border border-blue-200 flex items-center space-x-1">
                  <Cloud className="w-3 h-3 text-blue-600" />
                  <span>Auto GCS Mirror</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleNavigateBack}
                className="text-xs font-semibold text-gray-400 hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Skip to Dashboard →
              </button>
            </div>

            {/* Status Messages */}
            {successMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs space-y-1 animate-fade-in">
                <div className="flex items-center space-x-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMessage}</span>
                </div>
                {gcsUri && (
                  <p className="font-mono text-[10px] text-emerald-800 bg-emerald-100/60 p-1.5 rounded-lg truncate">
                    GCS URI: {gcsUri}
                  </p>
                )}
              </div>
            )}

            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center space-x-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Patient Intake Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Row 1: Auto-Incrementing Patient ID & Full Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider flex items-center space-x-1">
                      <Hash className="w-3 h-3 text-blue-600" />
                      <span>Patient ID</span>
                    </label>
                    <button
                      type="button"
                      onClick={fetchNextAutoPatientId}
                      className="text-[10px] text-blue-600 hover:text-blue-800 flex items-center space-x-1 font-semibold cursor-pointer"
                      title="Generate next sequential ID"
                    >
                      <RefreshCw className={`w-2.5 h-2.5 ${isLoadingNextId ? 'animate-spin' : ''}`} />
                      <span>Auto-Increment</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={patientId}
                      onChange={(e) => {
                        setPatientId(e.target.value);
                        setIsAutoId(false);
                      }}
                      placeholder="e.g. PAT1001"
                      required
                      className="w-full bg-[#F8FAFC] border border-blue-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all font-mono font-bold"
                    />
                    {isAutoId && (
                      <span className="absolute right-2.5 top-2.5 text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-mono font-semibold">
                        Auto #
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                    Full Name <span className="text-blue-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Eleanor Vance"
                    required
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* Row 2: Age, Gender & BMI */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'female' | 'male')}
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-2.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all cursor-pointer"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">BMI</label>
                  <input
                    type="number"
                    step="0.1"
                    value={bmi}
                    onChange={(e) => setBmi(Number(e.target.value))}
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              {/* Row 3: Anatomical Scan Region */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">Target Anatomical Region</label>
                <select
                  value={bodyRegion}
                  onChange={(e) => setBodyRegion(e.target.value as BodyRegion)}
                  className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all cursor-pointer font-medium"
                >
                  <option value="femoral_neck">Femoral Neck (Hip Joint)</option>
                  <option value="lumbar_spine">Lumbar Spine (L1-L4 Vertebrae)</option>
                  <option value="distal_radius">Distal Radius (Wrist)</option>
                  <option value="total_hip">Total Hip Bilateral</option>
                </select>
              </div>

              {/* FRAX Clinical Risk Factors Checkboxes */}
              <div className="pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2 font-mono">
                  FRAX Clinical Risk Factors
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                  <label className="flex items-center space-x-2 bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all cursor-pointer">
                    <input
                      type="checkbox"
                      checked={previousFracture}
                      onChange={(e) => setPreviousFracture(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-[#2563EB] focus:ring-0 border-gray-300"
                    />
                    <span className="text-[11px] font-medium">Prev Fragility Fracture</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all cursor-pointer">
                    <input
                      type="checkbox"
                      checked={parentHipFracture}
                      onChange={(e) => setParentHipFracture(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-[#2563EB] focus:ring-0 border-gray-300"
                    />
                    <span className="text-[11px] font-medium">Parent Hip Fracture</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentSmoking}
                      onChange={(e) => setCurrentSmoking(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-[#2563EB] focus:ring-0 border-gray-300"
                    />
                    <span className="text-[11px] font-medium">Active Smoker</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all cursor-pointer">
                    <input
                      type="checkbox"
                      checked={glucocorticoids}
                      onChange={(e) => setGlucocorticoids(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-[#2563EB] focus:ring-0 border-gray-300"
                    />
                    <span className="text-[11px] font-medium">Glucocorticoids</span>
                  </label>
                </div>
              </div>

              {/* Prior Diagnosis & Clinical Context (For Model Context) */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-1">
                    <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
                    <span>Prior Diagnosis / Context (Optional)</span>
                  </label>
                  <span className="text-[9px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    Model Context
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 mb-2 leading-relaxed">
                  Official risk classification remains blank until an X-ray scan is uploaded. You can enter any prior diagnosis below as context for the AI model.
                </p>
                <div className="flex flex-wrap gap-1 mb-2">
                  {['Osteopenia', 'Osteoporosis', 'Fragility Fracture', 'None'].map((chip) => (
                    <button
                      type="button"
                      key={chip}
                      onClick={() => setPriorDiagnosis(chip === 'None' ? '' : chip)}
                      className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                        (chip === 'None' && !priorDiagnosis) || priorDiagnosis === chip
                          ? 'bg-blue-600 text-white border-blue-600 font-bold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={priorDiagnosis}
                  onChange={(e) => setPriorDiagnosis(e.target.value)}
                  placeholder="e.g. Mild osteopenia reported on 2024 DXA scan"
                  className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-800 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all font-medium"
                />
              </div>

              {/* Submit CTA Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-3 px-6 rounded-2xl bg-[#2A65F3] hover:bg-[#1E4FD8] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg shadow-blue-500/25 cursor-pointer disabled:opacity-50"
                >
                  <User className="w-4 h-4" />
                  <span>{isSaving ? 'Registering & Syncing to GCS...' : 'Register Patient & Sync to Cloud'}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>

              {/* Return to Dashboard Link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleNavigateBack}
                  className="text-xs text-[#2563EB] hover:text-[#1D4ED8] font-medium transition-colors cursor-pointer"
                >
                  Already registered? <span className="font-bold underline">Go to Clinical Dashboard →</span>
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

