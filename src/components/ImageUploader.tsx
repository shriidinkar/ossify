import React, { useRef, useState, useEffect } from 'react';
import { 
  Upload, 
  FileImage, 
  CheckCircle2, 
  User, 
  AlertCircle, 
  Trash2, 
  Layers, 
  FolderUp, 
  Lock,
  TestTube,
  Activity,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Info,
  ArrowRight,
  UserX,
  Users
} from 'lucide-react';
import { PatientProfile, PatientImageRecord, BodyRegion, PatientBloodWork, BloodMarkerAnalysis } from '../types';

interface ImageUploaderProps {
  activePatient: PatientProfile | null;
  allPatients?: PatientProfile[];
  onPatientSaved: (patient: PatientProfile) => void;
  onBatchUploaded: (images: PatientImageRecord[]) => void;
  uploadedImages: PatientImageRecord[];
  selectedImage?: PatientImageRecord | null;
  onSelectImage?: (img: PatientImageRecord) => void;
  onDeleteScan?: (scanId: string) => void;
  isDarkMode: boolean;
  onDeletePatient?: (patientId: string) => void;
  onDeleteAllPatients?: () => void;
  onNavigateToMetrics?: () => void;
  onRunAnalysisAndGoToReport?: (scan?: PatientImageRecord) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  activePatient,
  allPatients = [],
  onPatientSaved,
  onBatchUploaded,
  uploadedImages,
  selectedImage,
  onSelectImage,
  onDeleteScan,
  isDarkMode,
  onDeletePatient,
  onDeleteAllPatients,
  onNavigateToMetrics,
  onRunAnalysisAndGoToReport
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const bloodFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Patient Registration Textboxes State
  const [patientId, setPatientId] = useState<string>(activePatient?.patientId || '');
  const [patientName, setPatientName] = useState<string>(activePatient?.name || '');
  const [age, setAge] = useState<number>(activePatient?.age || 65);
  const [gender, setGender] = useState<'female' | 'male'>(activePatient?.gender || 'female');
  const [bmi, setBmi] = useState<number>(activePatient?.bmi || 22.0);
  const [previousFracture, setPreviousFracture] = useState<boolean>(activePatient?.previousFracture ?? false);
  const [parentHipFracture, setParentHipFracture] = useState<boolean>(activePatient?.parentHipFracture ?? false);
  const [currentSmoking, setCurrentSmoking] = useState<boolean>(activePatient?.currentSmoking ?? false);
  const [glucocorticoids, setGlucocorticoids] = useState<boolean>(activePatient?.glucocorticoids ?? false);
  const [bodyRegion, setBodyRegion] = useState<BodyRegion>('femoral_neck');

  // Selectable Blood Work Feature State (MUST NOT automatically make up numbers)
  const [includeBloodWork, setIncludeBloodWork] = useState<boolean>(false);
  const [serumCalcium, setSerumCalcium] = useState<string>('');
  const [vitaminD25OH, setVitaminD25OH] = useState<string>('');
  const [parathyroidHormonePTH, setParathyroidHormonePTH] = useState<string>('');
  const [alkalinePhosphataseALP, setAlkalinePhosphataseALP] = useState<string>('');
  const [boneResorptionCTX, setBoneResorptionCTX] = useState<string>('');
  const [eGFR, setEGFR] = useState<string>('');
  const [bloodNotes, setBloodNotes] = useState<string>('');
  const [bloodFileName, setBloodFileName] = useState<string>('');
  const [bloodFileDataUrl, setBloodFileDataUrl] = useState<string | null>(null);
  const [isSavingBloodWork, setIsSavingBloodWork] = useState<boolean>(false);
  const [bloodWorkSaveSuccess, setBloodWorkSaveSuccess] = useState<string | null>(null);
  const [patientBloodReports, setPatientBloodReports] = useState<PatientBloodWork[]>([]);
  const [latestMarkerAnalysis, setLatestMarkerAnalysis] = useState<BloodMarkerAnalysis | null>(null);

  // UI Feedback States
  const [patientSaveSuccess, setPatientSaveSuccess] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSavingPatient, setIsSavingPatient] = useState<boolean>(false);
  const [lastUploadedFolder, setLastUploadedFolder] = useState<string | null>(null);
  const [justUploadedScansCount, setJustUploadedScansCount] = useState<number>(0);

  useEffect(() => {
    if (activePatient) {
      setPatientId(activePatient.patientId);
      setPatientName(activePatient.name);
      setAge(activePatient.age);
      setGender(activePatient.gender as 'female' | 'male');
      setBmi(activePatient.bmi);
      setPreviousFracture(activePatient.previousFracture);
      setParentHipFracture(activePatient.parentHipFracture);
      setCurrentSmoking(activePatient.currentSmoking);
      setGlucocorticoids(activePatient.glucocorticoids);
      fetchPatientBloodWork(activePatient.patientId);
    }
  }, [activePatient]);

  const fetchPatientBloodWork = async (pid: string) => {
    try {
      const res = await fetch(`/api/v1/patient-blood-work?patientId=${pid}`);
      if (res.ok) {
        const j = await res.json();
        const list: PatientBloodWork[] = j.data || [];
        setPatientBloodReports(list);
        if (list.length > 0) {
          const latestRes = await fetch(`/api/v1/patient-blood-work/latest?patientId=${pid}`);
          if (latestRes.ok) {
            const latestJ = await latestRes.json();
            setLatestMarkerAnalysis(latestJ.markerAnalysis || null);
          }
        } else {
          setLatestMarkerAnalysis(null);
        }
      }
    } catch (e) {
      console.warn('Failed to load blood work:', e);
    }
  };

  // Handle blood work report file upload
  const handleBloodFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setBloodFileName(file.name);

    // Convert to dataUrl for archiving
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result as string);
      reader.readAsDataURL(file);
    });
    setBloodFileDataUrl(dataUrl);

    // If file is JSON, extract lab values
    if (file.name.endsWith('.json')) {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed.serumCalcium !== undefined) setSerumCalcium(String(parsed.serumCalcium));
        if (parsed.vitaminD25OH !== undefined) setVitaminD25OH(String(parsed.vitaminD25OH));
        if (parsed.parathyroidHormonePTH !== undefined) setParathyroidHormonePTH(String(parsed.parathyroidHormonePTH));
        if (parsed.alkalinePhosphataseALP !== undefined) setAlkalinePhosphataseALP(String(parsed.alkalinePhosphataseALP));
        if (parsed.boneResorptionCTX !== undefined) setBoneResorptionCTX(String(parsed.boneResorptionCTX));
        if (parsed.eGFR !== undefined) setEGFR(String(parsed.eGFR));
        if (parsed.notes) setBloodNotes(String(parsed.notes));
      } catch (err) {
        console.warn('JSON parsing error for blood work file:', err);
      }
    }
  };

  // Save blood work record
  const handleSaveBloodWork = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!patientId.trim()) {
      setValidationError('Please specify an active Patient ID before uploading blood work.');
      return;
    }

    if (!serumCalcium && !vitaminD25OH && !parathyroidHormonePTH && !alkalinePhosphataseALP && !boneResorptionCTX && !bloodFileName) {
      setValidationError('Please enter at least one laboratory blood marker value or select a lab report file.');
      return;
    }

    setIsSavingBloodWork(true);
    setValidationError(null);
    setBloodWorkSaveSuccess(null);

    try {
      const payload = {
        patientId: patientId.trim().toUpperCase(),
        filename: bloodFileName || `bloodwork_${patientId.trim()}_${Date.now()}.json`,
        reportDataUrl: bloodFileDataUrl,
        serumCalcium: serumCalcium ? Number(serumCalcium) : undefined,
        vitaminD25OH: vitaminD25OH ? Number(vitaminD25OH) : undefined,
        parathyroidHormonePTH: parathyroidHormonePTH ? Number(parathyroidHormonePTH) : undefined,
        alkalinePhosphataseALP: alkalinePhosphataseALP ? Number(alkalinePhosphataseALP) : undefined,
        boneResorptionCTX: boneResorptionCTX ? Number(boneResorptionCTX) : undefined,
        eGFR: eGFR ? Number(eGFR) : undefined,
        notes: bloodNotes || 'Laboratory panel entered by clinician'
      };

      const res = await fetch('/api/v1/patient-blood-work', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record blood work');

      setBloodWorkSaveSuccess(`Laboratory blood work attached to Patient ${patientId}!`);
      if (data.markerAnalysis) {
        setLatestMarkerAnalysis(data.markerAnalysis);
      }
      fetchPatientBloodWork(patientId.trim().toUpperCase());
      setTimeout(() => setBloodWorkSaveSuccess(null), 4500);
    } catch (err: any) {
      setValidationError(err.message || 'Error saving blood work');
    } finally {
      setIsSavingBloodWork(false);
    }
  };

  // Save Patient Details
  const handleSavePatient = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!patientId.trim() || !patientName.trim()) {
      setValidationError('Please provide both Patient ID and Patient Name.');
      return;
    }

    setValidationError(null);
    setIsSavingPatient(true);

    const profile: PatientProfile = {
      id: `user_${patientId.trim()}`,
      patientId: patientId.trim().toUpperCase(),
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/v1/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });

      if (!res.ok) {
        throw new Error('Failed to save patient profile');
      }

      onPatientSaved(profile);
      setPatientSaveSuccess(`Patient ${profile.name} (${profile.patientId}) registered successfully!`);
      setTimeout(() => setPatientSaveSuccess(null), 4000);
    } catch (err: any) {
      setValidationError(err.message || 'Error saving patient profile');
    } finally {
      setIsSavingPatient(false);
    }
  };

  // Delete Individual Active Patient
  const handleDeleteCurrentPatient = async () => {
    if (!patientId.trim()) return;
    const confirmDelete = window.confirm(`Are you sure you want to delete patient ${patientName || patientId} and all associated records?`);
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/v1/patients/${patientId.trim().toUpperCase()}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        if (onDeletePatient) onDeletePatient(patientId.trim().toUpperCase());
        setPatientId('');
        setPatientName('');
        setPatientSaveSuccess('Patient record removed successfully.');
        setTimeout(() => setPatientSaveSuccess(null), 3000);
      }
    } catch (e) {
      console.error('Failed to delete patient:', e);
    }
  };

  // Delete All Patients
  const handleDeleteAllPatients = async () => {
    const confirmDelete = window.confirm('Are you sure you want to remove all registered patients? This action cannot be undone.');
    if (!confirmDelete) return;

    try {
      const res = await fetch('/api/v1/patients', {
        method: 'DELETE'
      });
      if (res.ok) {
        if (onDeleteAllPatients) onDeleteAllPatients();
        setPatientId('');
        setPatientName('');
        setPatientSaveSuccess('All patient records cleared successfully.');
        setTimeout(() => setPatientSaveSuccess(null), 3000);
      }
    } catch (e) {
      console.error('Failed to clear patients:', e);
    }
  };

  // Process Batch File Selection & Validation
  const handleBatchFiles = async (filesList: FileList | File[], folderName?: string) => {
    setValidationError(null);

    const activePid = (patientId.trim() || activePatient?.patientId || 'PAT7201').toUpperCase();
    if (!patientId.trim()) {
      setPatientId(activePid);
    }

    const filesArray = Array.from(filesList);
    if (filesArray.length === 0) return;

    const batchPayload: { filename: string; imageDataUrl: string; bodyRegion: BodyRegion }[] = [];
    const clientErrors: string[] = [];

    let detectedFolder = folderName;
    if (!detectedFolder && filesArray[0] && (filesArray[0] as any).webkitRelativePath) {
      const parts = (filesArray[0] as any).webkitRelativePath.split('/');
      if (parts.length > 1) {
        detectedFolder = parts[0];
      }
    }

    for (const file of filesArray) {
      if (!file.type.startsWith('image/') && !file.name.match(/\.(png|jpg|jpeg|webp|dcm|dicom)$/i)) {
        clientErrors.push(`File "${file.name}" is not a supported image format.`);
        continue;
      }

      // Auto-detect body region from filename if applicable, otherwise fallback to current bodyRegion state
      const lowerName = file.name.toLowerCase();
      let detectedRegion: BodyRegion = bodyRegion;
      if (lowerName.includes('spine') || lowerName.includes('lumbar') || lowerName.includes('l1') || lowerName.includes('l4')) {
        detectedRegion = 'lumbar_spine';
      } else if (lowerName.includes('radius') || lowerName.includes('wrist') || lowerName.includes('distal')) {
        detectedRegion = 'distal_radius';
      } else if (lowerName.includes('total_hip') || lowerName.includes('pelvis') || lowerName.includes('dual_hip')) {
        detectedRegion = 'total_hip';
      } else if (lowerName.includes('femur') || lowerName.includes('hip') || lowerName.includes('neck')) {
        detectedRegion = 'femoral_neck';
      }

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = () => reject(new Error(`Failed to read file ${file.name}`));
          reader.readAsDataURL(file);
        });

        batchPayload.push({
          filename: file.name,
          imageDataUrl: dataUrl,
          bodyRegion: detectedRegion
        });
      } catch (err: any) {
        clientErrors.push(err.message || `Error reading ${file.name}`);
      }
    }

    if (clientErrors.length > 0) {
      setValidationError(clientErrors.join(' | '));
    }

    if (batchPayload.length === 0) return;

    setIsUploading(true);
    const folderId = detectedFolder ? `fld_${activePid}_${Date.now().toString(36)}` : undefined;

    try {
      const res = await fetch('/api/v1/patient-images/upload-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activePatientId: activePid,
          folderId,
          folderName: detectedFolder,
          files: batchPayload
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Batch upload failed');
      }

      if (data.savedImages && data.savedImages.length > 0) {
        onBatchUploaded(data.savedImages);
        setJustUploadedScansCount(data.savedImages.length);
        if (detectedFolder) {
          setLastUploadedFolder(detectedFolder);
        }
        setPatientSaveSuccess(`Successfully uploaded and indexed ${data.savedImages.length} scan(s) for Patient ${activePid}!`);
        setTimeout(() => setPatientSaveSuccess(null), 5000);
      }
    } catch (err: any) {
      setValidationError(err.message || 'Failed to upload scans.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleBatchFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Patient Details & Registration Card */}
      <div className="p-6 rounded-3xl border border-gray-100 bg-white shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563EB]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">
                1. Patient Demographics &amp; Clinical Information
              </h3>
              <p className="text-xs text-gray-400">Manage patient profile and FRAX clinical risk factors</p>
            </div>
          </div>

          {/* Clean Patient Management Action Buttons (No DB terminology) */}
          <div className="flex items-center space-x-2">
            {patientId && (
              <button
                type="button"
                onClick={handleDeleteCurrentPatient}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all flex items-center space-x-1.5 cursor-pointer"
                title="Delete Current Patient"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Delete Patient</span>
              </button>
            )}

            {allPatients.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteAllPatients}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center space-x-1.5 cursor-pointer"
                title="Delete All Patients"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Patients</span>
              </button>
            )}
          </div>
        </div>

        {patientSaveSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center space-x-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{patientSaveSuccess}</span>
          </div>
        )}

        {validationError && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-start space-x-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold">Notice: </span>
              <span>{validationError}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSavePatient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Patient ID *</label>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="e.g. PAT7201"
                required
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white font-mono text-xs transition-all font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Patient Full Name *</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Eleanor Vance"
                required
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white text-xs transition-all font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Age (Years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                placeholder="65"
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white font-mono text-xs transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'female' | 'male')}
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white text-xs cursor-pointer transition-all"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Body Region</label>
              <select
                value={bodyRegion}
                onChange={(e) => setBodyRegion(e.target.value as BodyRegion)}
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white text-xs cursor-pointer transition-all"
              >
                <option value="femoral_neck">Femoral Neck (Hip)</option>
                <option value="lumbar_spine">Lumbar Spine (L1-L4)</option>
                <option value="distal_radius">Distal Radius (Wrist)</option>
                <option value="total_hip">Total Hip Joint</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">BMI (kg/m²)</label>
              <input
                type="number"
                step="0.1"
                value={bmi}
                onChange={(e) => setBmi(Number(e.target.value))}
                placeholder="22.0"
                className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-[#2563EB] focus:bg-white font-mono text-xs transition-all"
              />
            </div>
          </div>

          {/* Risk Factors Row */}
          <div className="pt-3 border-t border-gray-100">
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-2 font-mono">FRAX Clinical Risk Factors</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-gray-700">
              <label className="flex items-center space-x-2 cursor-pointer bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all">
                <input
                  type="checkbox"
                  checked={previousFracture}
                  onChange={(e) => setPreviousFracture(e.target.checked)}
                  className="rounded text-[#2563EB] focus:ring-0 border-gray-300"
                />
                <span className="font-medium text-[11px]">Previous Fracture</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all">
                <input
                  type="checkbox"
                  checked={parentHipFracture}
                  onChange={(e) => setParentHipFracture(e.target.checked)}
                  className="rounded text-[#2563EB] focus:ring-0 border-gray-300"
                />
                <span className="font-medium text-[11px]">Parent Hip Fracture</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all">
                <input
                  type="checkbox"
                  checked={currentSmoking}
                  onChange={(e) => setCurrentSmoking(e.target.checked)}
                  className="rounded text-[#2563EB] focus:ring-0 border-gray-300"
                />
                <span className="font-medium text-[11px]">Current Smoker</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer bg-[#F8FAFC] hover:bg-blue-50/50 p-2.5 rounded-xl border border-gray-200 transition-all">
                <input
                  type="checkbox"
                  checked={glucocorticoids}
                  onChange={(e) => setGlucocorticoids(e.target.checked)}
                  className="rounded text-[#2563EB] focus:ring-0 border-gray-300"
                />
                <span className="font-medium text-[11px]">Glucocorticoids</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSavingPatient}
              className="py-2.5 px-6 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer shadow-md shadow-blue-500/20"
            >
              <User className="w-3.5 h-3.5" />
              <span>{isSavingPatient ? 'Saving...' : 'Update Active Patient Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. Scan Upload Card (Single / Multiple Images or Folder) */}
      <div className="p-6 rounded-3xl border border-gray-100 bg-white shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563EB]">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">
                2. Patient Scan &amp; Folder Upload
              </h3>
              <p className="text-xs text-gray-400">Attach bone radiographs to patient record for AI comparison analysis</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-mono text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-100 flex items-center space-x-1">
              <Lock className="w-3 h-3 text-blue-600" />
              <span>Patient: {patientId || 'PAT7201'}</span>
            </span>
          </div>
        </div>

        {/* Upload Action Trigger Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-4 rounded-2xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/40 bg-[#F8FAFC] transition-all flex items-center space-x-3 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-gray-200 flex items-center justify-center text-blue-600 group-hover:scale-105 transition-transform">
              <FileImage className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-800">Upload Single / Multiple X-Ray Images</div>
              <div className="text-[10px] text-gray-400">PNG, JPEG, DICOM or WebP scan files</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            className="p-4 rounded-2xl border border-gray-200 hover:border-purple-500 hover:bg-purple-50/40 bg-[#F8FAFC] transition-all flex items-center space-x-3 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-gray-200 flex items-center justify-center text-purple-600 group-hover:scale-105 transition-transform">
              <FolderUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-800">Upload Entire Patient Folder</div>
              <div className="text-[10px] text-gray-400">Automatically packages and indexes folder scans</div>
            </div>
          </button>
        </div>

        {/* Hidden File and Folder Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => e.target.files && handleBatchFiles(e.target.files)}
          className="hidden"
        />

        <input
          ref={folderInputRef}
          type="file"
          // @ts-ignore
          webkitdirectory=""
          // @ts-ignore
          directory=""
          multiple
          onChange={(e) => e.target.files && handleBatchFiles(e.target.files)}
          className="hidden"
        />

        {/* Drag and Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/60'
              : 'border-gray-200 bg-[#F8FAFC] hover:border-[#2563EB] hover:bg-blue-50/30'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center text-[#2563EB] border border-gray-100">
            <Layers className="w-7 h-7" />
          </div>

          <div>
            <p className="text-sm font-bold text-gray-800">
              Click or drag single scans or folders here
            </p>
            <p className="text-xs text-gray-500 mt-1 font-mono">
              Files mapped exclusively to <span className="text-[#2563EB] font-bold">{patientId || 'PAT7201'}</span>
            </p>
          </div>

          {isUploading && (
            <div className="text-xs font-mono text-[#2563EB] animate-pulse flex items-center space-x-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Validating &amp; Linking patient scans...</span>
            </div>
          )}
        </div>

        {/* 3. MULTIPLE SCANS EVALUATION ACTION BAR */}
        {uploadedImages.length > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in">
            <div className="space-y-0.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start space-x-2">
                <CheckCircle2 className="w-5 h-5 text-cyan-300" />
                <h4 className="text-sm font-bold">
                  {uploadedImages.length} Bone Radiograph Scan(s) Indexed
                </h4>
              </div>
              <p className="text-xs text-blue-100">
                All scans are linked to Patient <span className="font-bold underline">{patientName || patientId}</span> and ready for AI densitometry evaluation.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
              {/* Primary Direct Run Scan Analysis -> Report */}
              <button
                type="button"
                id="btn-run-scan-analysis-report"
                onClick={() => {
                  if (onRunAnalysisAndGoToReport) {
                    onRunAnalysisAndGoToReport(selectedImage || uploadedImages[0]);
                  } else if (onNavigateToMetrics) {
                    onNavigateToMetrics();
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-white text-blue-800 hover:bg-blue-50 text-xs font-extrabold flex items-center space-x-2 shadow-md transition-all cursor-pointer ring-2 ring-white/50"
                title="Run full AI scan analysis and open diagnostic report directly"
              >
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Run Scan Analysis &amp; View Overall Diagnosis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                id="btn-analysis-of-metrics"
                onClick={() => onNavigateToMetrics && onNavigateToMetrics()}
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer border border-white/25"
              >
                <Activity className="w-4 h-4 text-cyan-300" />
                <span>Metrics View</span>
              </button>
            </div>
          </div>
        )}

        {/* Uploaded Images Table for Active Patient */}
        {uploadedImages.length > 0 && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-gray-700 tracking-wider">
                Attached Scans for Patient {patientId || 'PAT7201'} ({uploadedImages.length}):
              </h4>
              <span className="text-[11px] text-emerald-600 font-medium flex items-center space-x-1 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Indexed &amp; Ready for Evaluation</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {uploadedImages.map((img, idx) => {
                const isSelected = selectedImage?.imageId === img.imageId;
                return (
                  <div
                    key={img.imageId || idx}
                    onClick={() => onSelectImage && onSelectImage(img)}
                    className={`p-3.5 rounded-2xl bg-white border transition-all space-y-2.5 cursor-pointer relative group ${
                      isSelected
                        ? 'border-[#2563EB] ring-2 ring-blue-500/20 shadow-md'
                        : 'border-gray-200 hover:border-blue-300 shadow-sm'
                    }`}
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-gray-200 flex items-center justify-center">
                      <img
                        src={img.imageDataUrl}
                        alt={img.filename}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/75 text-[9px] font-mono text-cyan-300 backdrop-blur-xs">
                        Scan #{idx + 1}
                      </div>

                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md bg-blue-600 text-[9px] font-bold text-white shadow-xs">
                          Active Focus
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] font-mono space-y-1">
                      <p className="text-gray-800 font-bold truncate text-xs" title={img.filename}>
                        {img.filename}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-gray-500">
                        <span className="capitalize bg-gray-100 px-1.5 py-0.5 rounded text-gray-700 font-medium">
                          {img.bodyRegion.replace('_', ' ')}
                        </span>
                        <span className="text-[#2563EB] font-semibold font-mono">
                          {new Date(img.uploadedAt || Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectImage) onSelectImage(img);
                            if (onRunAnalysisAndGoToReport) {
                              onRunAnalysisAndGoToReport(img);
                            } else if (onNavigateToMetrics) {
                              onNavigateToMetrics();
                            }
                          }}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center space-x-1 cursor-pointer bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition-colors"
                          title="Run Analysis and open Diagnostic Report"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Run Analysis (Overall Diagnosis)</span>
                        </button>
                      </div>

                      {onDeleteScan && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteScan(img.imageId);
                          }}
                          className="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Scan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. PATIENT BLOOD WORK & METABOLIC BIOMARKER ENTRY (NO AUTO-MADE UP DATA) */}
      <div className="p-6 rounded-3xl border border-gray-100 bg-white shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <TestTube className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-gray-800">
                  3. Patient Blood Work &amp; Laboratory Biomarkers
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  Optional Clinical Context
                </span>
              </div>
              <p className="text-xs text-gray-400">Enter clinician-measured metabolic markers or upload official laboratory report file</p>
            </div>
          </div>

          {/* Toggle Switch */}
          <label className="flex items-center space-x-2.5 cursor-pointer bg-[#F8FAFC] hover:bg-purple-50/50 px-3.5 py-2 rounded-2xl border border-gray-200 transition-all">
            <input
              type="checkbox"
              checked={includeBloodWork}
              onChange={(e) => setIncludeBloodWork(e.target.checked)}
              className="rounded text-purple-600 focus:ring-0 border-gray-300 w-4 h-4 cursor-pointer"
            />
            <span className="text-xs font-bold text-gray-700">
              {includeBloodWork ? 'Blood Work Attached' : 'Enable Blood Work Entry'}
            </span>
          </label>
        </div>

        {bloodWorkSaveSuccess && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center space-x-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{bloodWorkSaveSuccess}</span>
          </div>
        )}

        {includeBloodWork ? (
          <div className="space-y-5">
            {/* Notice about real lab values */}
            <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-purple-900 text-xs flex items-start space-x-2.5">
              <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <span>Please enter the patient&apos;s verified laboratory numbers below or select a lab report file (JSON, PDF, CSV, or Image). Values are never automatically invented.</span>
              </div>
            </div>

            {/* Blood Report File Upload or Manual Values Input */}
            <form onSubmit={handleSaveBloodWork} className="space-y-4">
              <div className="p-4 rounded-2xl border border-dashed border-purple-200 bg-purple-50/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-800">
                      Upload Lab Report File (JSON, CSV, PDF, Image)
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono">
                      {bloodFileName ? `Selected: ${bloodFileName}` : 'Extracts biomarkers directly from laboratory documentation'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    ref={bloodFileInputRef}
                    type="file"
                    accept=".json,.csv,.pdf,image/*"
                    onChange={handleBloodFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bloodFileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-white border border-purple-300 text-purple-700 hover:bg-purple-50 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                  >
                    Select Lab File
                  </button>
                </div>
              </div>

              {/* Biomarker Inputs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Serum Calcium (mg/dL)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: 8.5–10.5</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={serumCalcium}
                    onChange={(e) => setSerumCalcium(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">25-OH Vitamin D (ng/mL)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: 30–100</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={vitaminD25OH}
                    onChange={(e) => setVitaminD25OH(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Intact PTH (pg/mL)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: 15–65</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={parathyroidHormonePTH}
                    onChange={(e) => setParathyroidHormonePTH(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Alkaline Phosphatase (ALP) (U/L)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: 44–147</span>
                  </div>
                  <input
                    type="number"
                    value={alkalinePhosphataseALP}
                    onChange={(e) => setAlkalinePhosphataseALP(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Beta-CTX Resorption (pg/mL)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: 100–600</span>
                  </div>
                  <input
                    type="number"
                    value={boneResorptionCTX}
                    onChange={(e) => setBoneResorptionCTX(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">eGFR (mL/min/1.73m²)</label>
                    <span className="text-[10px] text-gray-400 font-mono">Ref: &gt; 60</span>
                  </div>
                  <input
                    type="number"
                    value={eGFR}
                    onChange={(e) => setEGFR(e.target.value)}
                    placeholder="Enter value"
                    className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white font-mono text-xs transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-600 text-[11px] uppercase font-bold tracking-wider">Clinical Notes / Laboratory Source</label>
                <input
                  type="text"
                  value={bloodNotes}
                  onChange={(e) => setBloodNotes(e.target.value)}
                  placeholder="e.g. Hospital laboratory serum panel"
                  className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-800 focus:outline-hidden focus:border-purple-500 focus:bg-white text-xs transition-all"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingBloodWork}
                  className="py-2.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer shadow-md shadow-purple-500/20 disabled:opacity-50"
                >
                  <TestTube className="w-3.5 h-3.5" />
                  <span>{isSavingBloodWork ? 'Saving...' : 'Attach Blood Work to Patient'}</span>
                </button>
              </div>
            </form>

            {/* Stored Blood Work Reports List for Patient */}
            {patientBloodReports.length > 0 && (
              <div className="pt-3 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-gray-600 tracking-wider">
                    Attached Blood Reports for Patient {patientId} ({patientBloodReports.length}):
                  </span>
                  <span className="text-[10px] text-purple-700 font-mono bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                    Attached for Diagnostic Analysis
                  </span>
                </div>

                <div className="space-y-2">
                  {patientBloodReports.map((report) => (
                    <div
                      key={report.reportId}
                      className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-gray-800 font-mono">{report.reportId}</span>
                          <span className="text-[10px] text-gray-400">({new Date(report.uploadedAt).toLocaleDateString()})</span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-[11px] font-mono text-gray-600">
                          {report.serumCalcium && <span>Ca: <strong className="text-gray-900">{report.serumCalcium} mg/dL</strong></span>}
                          {report.vitaminD25OH && <span>25(OH)D: <strong className={report.vitaminD25OH < 20 ? 'text-red-600 font-bold' : 'text-gray-900'}>{report.vitaminD25OH} ng/mL</strong></span>}
                          {report.parathyroidHormonePTH && <span>PTH: <strong className={report.parathyroidHormonePTH > 65 ? 'text-amber-600 font-bold' : 'text-gray-900'}>{report.parathyroidHormonePTH} pg/mL</strong></span>}
                          {report.boneResorptionCTX && <span>CTX: <strong className={report.boneResorptionCTX > 600 ? 'text-red-600 font-bold' : 'text-gray-900'}>{report.boneResorptionCTX} pg/mL</strong></span>}
                          {report.eGFR && <span>eGFR: <strong className="text-gray-900">{report.eGFR}</strong></span>}
                        </div>
                        {report.notes && (
                          <div className="text-[11px] text-gray-500 italic">
                            {report.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {latestMarkerAnalysis && (
                  <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs space-y-1.5">
                    <div className="flex items-center space-x-2 text-amber-900 font-bold">
                      <Activity className="w-4 h-4 text-amber-600" />
                      <span>Biomarker Evaluation: {latestMarkerAnalysis.summary}</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      {latestMarkerAnalysis.metabolicImpactOnBone}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-gray-500 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Info className="w-4 h-4 text-gray-400" />
              <span>Blood work entry is currently disabled. Scans will be analyzed in standalone radiographic mode.</span>
            </div>
            <button
              type="button"
              onClick={() => setIncludeBloodWork(true)}
              className="text-xs font-bold text-purple-600 hover:text-purple-800 underline cursor-pointer"
            >
              Enable Blood Work Entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
