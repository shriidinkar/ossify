import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Activity,
  ShieldAlert,
  Save,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  Info,
  Calendar,
  FileText,
  Lock
} from 'lucide-react';
import { PatientProfile } from '../types';

interface UpdatePatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile | null;
  onPatientUpdated: (updatedPatient: PatientProfile) => void;
}

export const UpdatePatientModal: React.FC<UpdatePatientModalProps> = ({
  isOpen,
  onClose,
  patient,
  onPatientUpdated
}) => {
  if (!isOpen || !patient) return null;

  const [name, setName] = useState(patient.name || '');
  const [age, setAge] = useState<number>(patient.age || 60);
  const [gender, setGender] = useState<'female' | 'male' | 'other'>(patient.gender || 'female');
  const [bmi, setBmi] = useState<number>(patient.bmi || 22.5);
  const [baselineBmd, setBaselineBmd] = useState<number>(patient.baselineBmd || 0.700);
  const [priorDiagnosis, setPriorDiagnosis] = useState<string>(patient.priorDiagnosis || '');
  
  // FRAX Risk Factors
  const [previousFracture, setPreviousFracture] = useState<boolean>(Boolean(patient.previousFracture));
  const [parentHipFracture, setParentHipFracture] = useState<boolean>(Boolean(patient.parentHipFracture));
  const [currentSmoking, setCurrentSmoking] = useState<boolean>(Boolean(patient.currentSmoking));
  const [glucocorticoids, setGlucocorticoids] = useState<boolean>(Boolean(patient.glucocorticoids));
  const [rheumatoidArthritis, setRheumatoidArthritis] = useState<boolean>(Boolean(patient.rheumatoidArthritis));
  const [secondaryOsteoporosis, setSecondaryOsteoporosis] = useState<boolean>(Boolean(patient.secondaryOsteoporosis));
  const [alcoholUnitsPerDay, setAlcoholUnitsPerDay] = useState<number>(patient.alcoholUnitsPerDay || 0);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sync state if incoming patient prop changes
  useEffect(() => {
    if (patient) {
      setName(patient.name || '');
      setAge(patient.age || 60);
      setGender(patient.gender || 'female');
      setBmi(patient.bmi || 22.5);
      setBaselineBmd(patient.baselineBmd || 0.700);
      setPriorDiagnosis(patient.priorDiagnosis || '');
      setPreviousFracture(Boolean(patient.previousFracture));
      setParentHipFracture(Boolean(patient.parentHipFracture));
      setCurrentSmoking(Boolean(patient.currentSmoking));
      setGlucocorticoids(Boolean(patient.glucocorticoids));
      setRheumatoidArthritis(Boolean(patient.rheumatoidArthritis));
      setSecondaryOsteoporosis(Boolean(patient.secondaryOsteoporosis));
      setAlcoholUnitsPerDay(patient.alcoholUnitsPerDay || 0);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [patient]);

  const priorDiagnosisOptions = [
    'None / Unassessed',
    'Osteopenia (Prior DXA)',
    'Osteoporosis (T-score < -2.5)',
    'Severe Osteoporosis with Fragility Fracture',
    'Postmenopausal Bone Loss',
    'Glucocorticoid-Induced Osteopenia',
    'Secondary Hyperparathyroidism Bone Loss'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Patient full name cannot be blank.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const payload: Partial<PatientProfile> = {
        name: name.trim(),
        age: Number(age),
        gender,
        bmi: Number(bmi),
        baselineBmd: Number(baselineBmd),
        priorDiagnosis: priorDiagnosis.trim() || undefined,
        previousFracture,
        parentHipFracture,
        currentSmoking,
        glucocorticoids,
        rheumatoidArthritis,
        secondaryOsteoporosis,
        alcoholUnitsPerDay: Number(alcoholUnitsPerDay)
      };

      const res = await fetch(`/api/v1/patients/${patient.patientId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update patient details.');
      }

      const updated = data.patient || { ...patient, ...payload };
      setSuccessMessage(`Patient ${updated.name} (${updated.patientId}) updated successfully!`);
      onPatientUpdated(updated);

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error updating patient records in database.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden my-8 transform transition-all">
        
        {/* Modal Header */}
        <div className="bg-linear-to-r from-blue-600 to-indigo-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Update Patient Details</h2>
              <p className="text-xs text-blue-100 flex items-center space-x-1.5">
                <span>Record ID:</span>
                <span className="font-mono bg-white/20 px-1.5 py-0.5 rounded text-white font-bold">
                  {patient.patientId}
                </span>
                <span>• Syncs directly to Database & GCS</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[calc(85vh-120px)] overflow-y-auto">
          
          {/* Status Banners */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-2 text-xs text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Section 1: Demographics */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              1. Patient Demographics & Identification
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Patient ID (Read-only) */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Patient ID (Permanent)
                </label>
                <div className="flex items-center space-x-2 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-500 font-mono">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{patient.patientId}</span>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                  required
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Age (Years)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Biological Sex / Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other / Non-Binary</option>
                </select>
              </div>

              {/* BMI */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Body Mass Index (BMI kg/m²)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={10}
                  max={60}
                  value={bmi}
                  onChange={(e) => setBmi(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                />
              </div>

              {/* Baseline BMD */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Baseline BMD (g/cm²)
                </label>
                <input
                  type="number"
                  step="0.001"
                  min={0.2}
                  max={1.6}
                  value={baselineBmd}
                  onChange={(e) => setBaselineBmd(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Prior Diagnosis & Clinical History (Context for Model) */}
          <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-blue-900 flex items-center space-x-1.5">
                <Stethoscope className="w-4 h-4 text-blue-600" />
                <span>Prior Diagnosis & Clinical History</span>
              </label>
              <span className="text-[10px] text-blue-600 font-semibold bg-blue-100/70 px-2 py-0.5 rounded-full">
                Optional
              </span>
            </div>
            
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Before an X-ray is uploaded, the official densitometric risk classification remains blank/unassessed. Any prior diagnosis entered here is stored as historical context and provided during scan evaluation.
            </p>

            {/* Quick Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {priorDiagnosisOptions.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setPriorDiagnosis(opt === 'None / Unassessed' ? '' : opt)}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-medium ${
                    (opt === 'None / Unassessed' && !priorDiagnosis) || priorDiagnosis === opt
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={priorDiagnosis}
              onChange={(e) => setPriorDiagnosis(e.target.value)}
              placeholder="e.g. Mild Osteopenia diagnosed 2024, L1-L4 T-score -1.8"
              className="w-full text-xs bg-white border border-blue-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          {/* Section 3: FRAX Clinical Risk Factors */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              2. FRAX Clinical Risk Factors
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              
              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Previous Fragility Fracture</span>
                <input
                  type="checkbox"
                  checked={previousFracture}
                  onChange={(e) => setPreviousFracture(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Parent Fractured Hip</span>
                <input
                  type="checkbox"
                  checked={parentHipFracture}
                  onChange={(e) => setParentHipFracture(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Active Tobacco Smoking</span>
                <input
                  type="checkbox"
                  checked={currentSmoking}
                  onChange={(e) => setCurrentSmoking(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Glucocorticoid Therapy</span>
                <input
                  type="checkbox"
                  checked={glucocorticoids}
                  onChange={(e) => setGlucocorticoids(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Rheumatoid Arthritis</span>
                <input
                  type="checkbox"
                  checked={rheumatoidArthritis}
                  onChange={(e) => setRheumatoidArthritis(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100/70 transition-colors">
                <span className="text-xs font-semibold text-slate-700">Secondary Osteoporosis</span>
                <input
                  type="checkbox"
                  checked={secondaryOsteoporosis}
                  onChange={(e) => setSecondaryOsteoporosis(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </label>
            </div>
          </div>

          {/* Modal Footer / Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl shadow-md shadow-blue-500/20 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isLoading ? 'Saving Changes...' : 'Save & Update Details'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
