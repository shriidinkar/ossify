import React, { useState, useRef } from 'react';
import {
  Upload,
  X,
  FileImage,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  FolderUp,
  Layers,
  ArrowRight
} from 'lucide-react';
import { PatientProfile, BodyRegion, PatientImageRecord, PatientXrayScan } from '../types';
import { SAMPLE_SCANS } from '../data/sampleScans';

interface QuickScanUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile | null;
  onScanUploaded: (scan: PatientXrayScan, imageRecord?: PatientImageRecord) => void;
  onLaunchAnalysis?: (scan: PatientXrayScan) => void;
  onRunAnalysisAndGoToReport?: (scan?: PatientXrayScan) => void;
}

interface QueuedScan {
  id: string;
  file?: File;
  previewUrl: string;
  filename: string;
  bodyRegion: BodyRegion;
}

export const QuickScanUploadModal: React.FC<QuickScanUploadModalProps> = ({
  isOpen,
  onClose,
  patient,
  onScanUploaded,
  onLaunchAnalysis,
  onRunAnalysisAndGoToReport
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [queuedScans, setQueuedScans] = useState<QueuedScan[]>([]);
  const [bodyRegion, setBodyRegion] = useState<BodyRegion>('femoral_neck');
  const [scanNotes, setScanNotes] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [lastSavedScan, setLastSavedScan] = useState<PatientXrayScan | null>(null);

  if (!isOpen || !patient) return null;

  const handleFilesSelect = (files: FileList | File[]) => {
    const filesArray = Array.from(files);
    const newQueue: QueuedScan[] = [];
    let hasInvalid = false;

    for (const file of filesArray) {
      if (!file.type.startsWith('image/') && !file.name.match(/\.(png|jpg|jpeg|webp|dcm|dicom)$/i)) {
        hasInvalid = true;
        continue;
      }

      const lowerName = file.name.toLowerCase();
      let detectedRegion: BodyRegion = bodyRegion;
      if (lowerName.includes('spine') || lowerName.includes('lumbar')) {
        detectedRegion = 'lumbar_spine';
      } else if (lowerName.includes('radius') || lowerName.includes('wrist')) {
        detectedRegion = 'distal_radius';
      } else if (lowerName.includes('hip') || lowerName.includes('femur')) {
        detectedRegion = 'femoral_neck';
      }

      const previewUrl = URL.createObjectURL(file);
      newQueue.push({
        id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        file,
        previewUrl,
        filename: file.name,
        bodyRegion: detectedRegion
      });
    }

    if (hasInvalid) {
      setErrorMessage('Some non-image files were skipped.');
    } else {
      setErrorMessage(null);
    }

    if (newQueue.length > 0) {
      setQueuedScans(prev => [...prev, ...newQueue]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelect(e.dataTransfer.files);
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_SCANS[0]) => {
    const sampleQueueItem: QueuedScan = {
      id: `sample_${sample.id}_${Date.now()}`,
      previewUrl: sample.imageUrl,
      filename: `Sample_${sample.title.replace(/\s+/g, '_')}.png`,
      bodyRegion: sample.bodyRegion
    };
    setQueuedScans(prev => [...prev, sampleQueueItem]);
    setScanNotes(`Clinical reference scan: ${sample.title}`);
    setErrorMessage(null);
  };

  const handleRemoveQueuedScan = (id: string) => {
    setQueuedScans(prev => prev.filter(s => s.id !== id));
  };

  const handleUpload = async (andAnalyze?: boolean) => {
    if (queuedScans.length === 0) {
      setErrorMessage('Please select or drop at least one X-ray scan image first.');
      return;
    }

    setIsUploading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Convert all queued scans to DataUrls if needed
      const batchFiles: { filename: string; imageDataUrl: string; bodyRegion: BodyRegion }[] = [];

      for (const item of queuedScans) {
        let dataUrl = item.previewUrl;
        if (item.file) {
          dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.onerror = () => reject(new Error(`Failed to read file ${item.filename}`));
            reader.readAsDataURL(item.file!);
          });
        }
        batchFiles.push({
          filename: item.filename,
          imageDataUrl: dataUrl,
          bodyRegion: item.bodyRegion
        });
      }

      // Call batch upload endpoint
      const res = await fetch('/api/v1/patient-images/upload-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activePatientId: patient.patientId,
          folderName: 'Clinical DXA Scans',
          files: batchFiles
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to upload scans to database');
      }

      const resData = await res.json();
      const savedImages: PatientImageRecord[] = resData.savedImages || [];
      const savedScans: PatientXrayScan[] = resData.savedScans || [];

      if (savedScans.length > 0) {
        savedScans.forEach((scan, index) => {
          onScanUploaded(scan, savedImages[index]);
        });
        setLastSavedScan(savedScans[0]);

        if (andAnalyze && onRunAnalysisAndGoToReport) {
          onRunAnalysisAndGoToReport(savedScans[0]);
          onClose();
          return;
        }
      }

      setSuccessMessage(`Successfully uploaded and indexed ${batchFiles.length} scan(s) for ${patient.name} (${patient.patientId})!`);
      setQueuedScans([]);
    } catch (err: any) {
      console.error('Scan upload error:', err);
      setErrorMessage(err.message || 'Error occurred while saving scans.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setQueuedScans([]);
    setErrorMessage(null);
    setSuccessMessage(null);
    setLastSavedScan(null);
    setScanNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                <Upload className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Upload Patient X-Ray Scans</h3>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Target Patient: <span className="font-bold text-gray-800">{patient.name}</span>{' '}
              <span className="font-mono text-[#2563EB] bg-blue-50 px-1.5 py-0.5 rounded font-bold">
                {patient.patientId}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 flex-1">
          {/* Success Banner */}
          {successMessage && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
              <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto">
                {onRunAnalysisAndGoToReport && (
                  <button
                    onClick={() => {
                      onRunAnalysisAndGoToReport(lastSavedScan || undefined);
                      onClose();
                    }}
                    className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run Scan Analysis &amp; View Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {onLaunchAnalysis && lastSavedScan && !onRunAnalysisAndGoToReport && (
                  <button
                    onClick={() => {
                      onLaunchAnalysis(lastSavedScan);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all flex items-center space-x-1 cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Evaluate Scans Now</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Body Region Selector */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Default Anatomical Scan Region
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'femoral_neck', label: 'Femoral Neck' },
                { id: 'lumbar_spine', label: 'Lumbar Spine' },
                { id: 'distal_radius', label: 'Distal Radius' },
                { id: 'total_hip', label: 'Dual Hip' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBodyRegion(item.id as BodyRegion)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold text-center transition-all border cursor-pointer ${
                    bodyRegion === item.id
                      ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Upload Drop Zone */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Select or Drop Single / Multiple Scans
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleFilesSelect(e.target.files);
                }
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-[#2563EB] bg-blue-50/60'
                  : 'border-gray-300 hover:border-[#2563EB] bg-gray-50/50 hover:bg-blue-50/20'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#2563EB] flex items-center justify-center mx-auto mb-3 shadow-xs">
                <FolderUp className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-gray-800">
                Click to browse or drop multiple X-Ray scans
              </p>
              <p className="text-[11px] text-gray-400 mt-1">
                You can select multiple files at once (PNG, JPEG, WebP, converted DICOM)
              </p>
            </div>
          </div>

          {/* Queued Scans List */}
          {queuedScans.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Ready to Upload ({queuedScans.length} Scans):
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Clear Queue
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-52 overflow-y-auto p-1">
                {queuedScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="p-2 rounded-xl bg-gray-50 border border-gray-200 relative group space-y-1"
                  >
                    <div className="aspect-video bg-black rounded-lg overflow-hidden flex items-center justify-center">
                      <img src={scan.previewUrl} alt={scan.filename} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[11px] font-bold text-gray-800 truncate" title={scan.filename}>
                      {scan.filename}
                    </p>
                    <span className="text-[10px] text-gray-500 capitalize block">
                      {scan.bodyRegion.replace('_', ' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveQueuedScan(scan.id)}
                      className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                      title="Remove scan"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Clinical Sample Presets */}
          <div>
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
              Or Add from Standard Clinical Reference Samples:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SAMPLE_SCANS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSample(s)}
                  className="p-2 rounded-xl bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-left transition-all flex items-center space-x-2.5 cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-lg bg-black overflow-hidden shrink-0">
                    <img src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 group-hover:text-[#2563EB] truncate">
                      {s.title}
                    </p>
                    <p className="text-[10px] text-gray-400 capitalize">
                      {s.bodyRegion.replace('_', ' ')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Clinical Scan Notes */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Radiology / Acquisition Notes (Optional)
            </label>
            <input
              type="text"
              value={scanNotes}
              onChange={(e) => setScanNotes(e.target.value)}
              placeholder="e.g. Multi-site osteoporosis evaluation, femoral neck & lumbar spine..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between sticky bottom-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold cursor-pointer transition-colors"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {onRunAnalysisAndGoToReport && (
              <button
                type="button"
                onClick={() => handleUpload(true)}
                disabled={isUploading || queuedScans.length === 0}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all shadow-md shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
                title="Upload scan and navigate immediately to diagnostic report"
              >
                <Sparkles className="w-4 h-4" />
                <span>Upload &amp; Run Analysis (Open Report)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleUpload(false)}
              disabled={isUploading || queuedScans.length === 0}
              className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-600" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-gray-600" />
                  <span>Upload Only</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
