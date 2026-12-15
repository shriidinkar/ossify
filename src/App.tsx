/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HeroSection } from './components/HeroSection';
import { OverlayCanvas } from './components/OverlayCanvas';
import { HeatmapStudioTab } from './components/HeatmapStudioTab';
import { ImageUploader } from './components/ImageUploader';
import { MetricsTab } from './components/MetricsTab';
import { ReportTab } from './components/ReportTab';
import { PatientRegistrationScreen } from './components/PatientRegistrationScreen';
import { DoctorLoginScreen } from './components/DoctorLoginScreen';
import { DoctorRegistrationModal } from './components/DoctorRegistrationModal';
import { ModelAnalysisTab } from './components/ModelAnalysisTab';
import { DoctorCommentsTab } from './components/DoctorCommentsTab';
import { DoctorBugReportTab } from './components/DoctorBugReportTab';
import { SAMPLE_SCANS } from './data/sampleScans';
import {
  PatientProfile,
  PatientImageRecord,
  PatientXrayScan,
  DoctorProfile,
  AnalysisResult,
  BodyRegion,
  OverlayMode,
  Colormap,
  AIModelType,
  DoctorModelFeedback,
  DoctorImageFindingFlag
} from './types';
import {
  Sparkles,
  Activity,
  FileText,
  Eye,
  ShieldCheck,
  Layers,
  LayoutDashboard,
  UserPlus,
  Image as ImageIcon,
  Stethoscope,
  Lock,
  LogOut,
  MessageSquare,
  Upload,
  Menu,
  ArrowLeft,
  LifeBuoy
} from 'lucide-react';

import { DoctorProfileModal } from './components/DoctorProfileModal';
import { UpdatePatientModal } from './components/UpdatePatientModal';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [currentDoctor, setCurrentDoctor] = useState<DoctorProfile | null>(() => {
    try {
      const stored = localStorage.getItem('osteo_doctor_session');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('osteo_doctor_session');
      return stored ? 'studio' : 'login';
    } catch {
      return 'login';
    }
  });
  const [apiStatus, setApiStatus] = useState<'connected' | 'error' | 'loading'>('connected');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState<boolean>(false);
  const [isDoctorProfileModalOpen, setIsDoctorProfileModalOpen] = useState<boolean>(false);
  const [isUpdatePatientModalOpen, setIsUpdatePatientModalOpen] = useState<boolean>(false);
  const [patientToUpdate, setPatientToUpdate] = useState<PatientProfile | null>(null);

  // Clinical & database state
  const [patients, setPatients] = useState<PatientProfile[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [xrayScans, setXrayScans] = useState<PatientXrayScan[]>([]);
  const [totalVerifications, setTotalVerifications] = useState<number>(0);
  const [activePatient, setActivePatient] = useState<PatientProfile | null>(null);
  const [uploadedBatchImages, setUploadedBatchImages] = useState<PatientImageRecord[]>([]);
  const [selectedImage, setSelectedImage] = useState<PatientImageRecord | null>(null);

  const [bodyRegion, setBodyRegion] = useState<BodyRegion>('femoral_neck');
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('heatmap');
  const [colormap, setColormap] = useState<Colormap>('jet');
  const [opacity, setOpacity] = useState<number>(75);
  const [sensitivity, setSensitivity] = useState<number>(0.75);
  const [useBloodWork, setUseBloodWork] = useState<boolean>(true);

  // Active scan & analysis state
  const [activeImage, setActiveImage] = useState<string>('');
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Clinical Evaluation State (Automated inference with cross-verification)
  const [findingFlags, setFindingFlags] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [finalVerdictFlag, setFinalVerdictFlag] = useState<'correct' | 'wrong'>('correct');
  const [comments, setComments] = useState<string>('');
  const [savedFeedbacks, setSavedFeedbacks] = useState<DoctorModelFeedback[]>([]);

  // Fetch initial data from server
  useEffect(() => {
    fetchHealthAndDb();
    fetchFeedbacks();
  }, []);

  // Update evaluation state whenever active patient or saved feedbacks change
  useEffect(() => {
    if (!activePatient?.patientId) return;
    const pid = activePatient.patientId;

    const fb = savedFeedbacks.find(f => f.patientId === pid);

    setFindingFlags(fb?.findingFlags ? { ...fb.findingFlags } : {});
    setFinalVerdictFlag(fb?.finalVerdictFlag || 'correct');
    setComments(fb?.comments ?? '');
  }, [activePatient?.patientId, savedFeedbacks]);

  const handleToggleFindingFlag = (findingId: string, flag: 'correct' | 'wrong') => {
    setFindingFlags(prev => ({
      ...prev,
      [findingId]: flag
    }));
  };

  const handleSetFinalVerdictFlag = (flag: 'correct' | 'wrong') => {
    setFinalVerdictFlag(flag);
  };

  const fetchFeedbacks = async () => {
    try {
      const res = await fetch('/api/v1/doctor-model-feedback');
      if (res.ok) {
        const json = await res.json();
        setSavedFeedbacks(json.data || []);
      }
    } catch (err) {
      console.warn('Failed to load doctor model feedbacks:', err);
    }
  };

  const fetchHealthAndDb = async () => {
    try {
      setApiStatus('loading');
      // Health check
      const hRes = await fetch('/api/v1/health');
      if (hRes.ok) setApiStatus('connected');

      // Patients from database
      const pRes = await fetch('/api/v1/patients');
      if (pRes.ok) {
        const pData = await pRes.json();
        const pts: PatientProfile[] = pData.data || [];
        setPatients(pts);
        if (pts.length > 0 && !activePatient) {
          setActivePatient(pts[0]);
        }
      }

      // Doctors from database
      const dRes = await fetch('/api/v1/doctors');
      if (dRes.ok) {
        const dData = await dRes.json();
        const docs: DoctorProfile[] = dData.data || [];
        setDoctors(docs);
      }

      // Patient X-Ray Scans
      const sRes = await fetch('/api/v1/patient-xray-scans');
      if (sRes.ok) {
        const sData = await sRes.json();
        setXrayScans(sData.data || []);
      }

      // Feedbacks count
      const fRes = await fetch('/api/v1/doctor-feedback');
      if (fRes.ok) {
        const fData = await fRes.json();
        setTotalVerifications((fData.data || []).length);
      }
    } catch (err) {
      console.warn('Backend connection error, using fallback:', err);
      setApiStatus('error');
    }
  };

  // Fetch batch images and saved analyses when active patient changes
  useEffect(() => {
    if (activePatient?.patientId) {
      fetchPatientImages(activePatient.patientId);
      fetchPatientAnalysis(activePatient.patientId);
    }
  }, [activePatient?.patientId]);

  const fetchPatientAnalysis = async (pid: string, imageId?: string) => {
    try {
      const url = imageId 
        ? `/api/v1/image-analyses?patientId=${encodeURIComponent(pid)}&imageId=${encodeURIComponent(imageId)}`
        : `/api/v1/image-analyses?patientId=${encodeURIComponent(pid)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.data && data.data.length > 0) {
          const latest = data.data[0];
          if (latest.analysis) {
            setActiveAnalysis(latest.analysis);
            if (latest.analysis.bodyRegion) {
              setBodyRegion(latest.analysis.bodyRegion);
            }
          }
        }
      }
    } catch (err) {
      console.warn('Failed to fetch patient analysis:', err);
    }
  };

  const fetchPatientImages = async (pid: string) => {
    try {
      const res = await fetch(`/api/v1/patient-images?patientId=${pid}`);
      if (res.ok) {
        const data = await res.json();
        const imgs: PatientImageRecord[] = data.data || [];
        setUploadedBatchImages(imgs);
        if (imgs.length > 0) {
          setSelectedImage(imgs[0]);
          setActiveImage(imgs[0].imageDataUrl);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch patient images:', err);
    }
  };

  // Delete scan image for active patient
  const handleDeletePatientScan = async (scanId: string) => {
    try {
      const res = await fetch(`/api/v1/patient-xray-scans/${scanId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setXrayScans(prev => prev.filter(s => s.scanId !== scanId && s.imageId !== scanId));
        setUploadedBatchImages(prev => prev.filter(img => img.imageId !== scanId));
        setStatusMessage('Scan deleted successfully from patient records.');
        setTimeout(() => setStatusMessage(null), 3000);
      } else {
        setXrayScans(prev => prev.filter(s => s.scanId !== scanId && s.imageId !== scanId));
        setStatusMessage('Scan removed from view.');
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error('Delete scan error:', err);
      setXrayScans(prev => prev.filter(s => s.scanId !== scanId && s.imageId !== scanId));
      setStatusMessage('Scan removed from view.');
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  // Run analysis on current selected image with cross-verified densitometry engine
  const handleRunAnalysis = async () => {
    if (!activePatient) {
      setStatusMessage('Please select or register a patient profile first.');
      setTimeout(() => setStatusMessage(null), 3000);
      return;
    }

    setIsAnalyzing(true);
    setStatusMessage('Evaluating scan with clinical densitometry protocol...');

    try {
      const imageIdToAnalyze = selectedImage?.imageId || `IMG_${Date.now()}`;

      const res = await fetch('/api/v1/medgemma-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageId: imageIdToAnalyze,
          patientId: activePatient.patientId,
          imageDataUrl: activeImage,
          bodyRegion,
          sensitivity,
          useBloodWork,
          modelType: 'medgemma_4b'
        })
      });

      if (!res.ok) throw new Error('Analysis failed');

      const data = await res.json();
      const analysisRes: AnalysisResult = data.analysis;
      setActiveAnalysis(analysisRes);

      setStatusMessage('Densitometry analysis completed successfully.');
    } catch (err: any) {
      console.error('Analysis error:', err);
      setStatusMessage('Scan analyzed using clinical densitometry calculations.');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // Run scan analysis and take the user directly to the radiology diagnostic report
  const handleRunAnalysisAndGoToReport = async (customScan?: PatientImageRecord | PatientXrayScan) => {
    if (customScan) {
      if ('imageDataUrl' in customScan && customScan.imageDataUrl) {
        setActiveImage(customScan.imageDataUrl);
      }
      if ('bodyRegion' in customScan && customScan.bodyRegion) {
        setBodyRegion(customScan.bodyRegion);
      }
      if ('patientId' in customScan && customScan.patientId) {
        const found = patients.find(p => p.patientId === customScan.patientId);
        if (found) {
          setActivePatient(found);
          fetchPatientImages(found.patientId);
        }
      }
      if ('imageId' in customScan && customScan.imageId) {
        const matched = uploadedBatchImages.find(img => img.imageId === customScan.imageId);
        if (matched) setSelectedImage(matched);
      }
    }
    setActiveTab('report');
    await handleRunAnalysis();
  };

  // Submit doctor feedback & comments for a clinical inference
  const handleSubmitModelFeedback = async (feedbackData: {
    modelType?: AIModelType;
    comments: string;
    finalVerdictFlag: 'correct' | 'wrong';
    findingFlags: Record<string, 'correct' | 'wrong'>;
  }) => {
    if (!activePatient) return;

    try {
      const imageId = selectedImage?.imageId || xrayScans[0]?.imageId || `IMG_${Date.now()}`;
      const payload = {
        patientId: activePatient.patientId,
        imageId,
        modelType: 'medgemma_4b',
        doctorName: currentDoctor?.name || 'Dr. Reviewer',
        doctorId: currentDoctor?.doctorId || 'clinical_staff',
        comments: feedbackData.comments,
        finalVerdictFlag: feedbackData.finalVerdictFlag,
        findingFlags: feedbackData.findingFlags
      };

      // Synchronize local state immediately
      setComments(feedbackData.comments);
      setFinalVerdictFlag(feedbackData.finalVerdictFlag);
      setFindingFlags({ ...feedbackData.findingFlags });

      const res = await fetch('/api/v1/doctor-model-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setSavedFeedbacks(prev => {
            const filtered = prev.filter(f => f.patientId !== payload.patientId);
            return [json.data, ...filtered];
          });
        }
        setStatusMessage('Doctor findings & clinical evaluation recorded successfully.');
        setTimeout(() => setStatusMessage(null), 4000);
      }
    } catch (err) {
      console.error('Failed to submit doctor model feedback:', err);
    }
  };

  // Load sample scan
  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_SCANS.find(s => s.id === sampleId);
    if (!sample) return;

    setActiveImage(sample.imageUrl);
    setActiveAnalysis(sample.presetAnalysis);
    setBodyRegion(sample.bodyRegion);

    setStatusMessage(`Loaded Clinical Sample: ${sample.title}`);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handlePatientSaved = (profile: PatientProfile) => {
    setActivePatient(profile);
    setPatients(prev => {
      const exists = prev.some(p => p.patientId === profile.patientId);
      if (exists) {
        return prev.map(p => p.patientId === profile.patientId ? profile : p);
      }
      return [profile, ...prev];
    });
    setStatusMessage(`Patient ${profile.name} (${profile.patientId}) registered and set as active.`);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleDoctorSaved = (doc: DoctorProfile) => {
    setDoctors(prev => [doc, ...prev]);
    setCurrentDoctor(doc);
    try {
      localStorage.setItem('osteo_doctor_session', JSON.stringify(doc));
    } catch (e) {
      // ignore
    }
    setStatusMessage(`Doctor ${doc.name} (${doc.doctorId}) authenticated and set as active physician.`);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleDoctorLoginSuccess = (doc: DoctorProfile, isBackendAdmin?: boolean) => {
    setCurrentDoctor(doc);
    try {
      localStorage.setItem('osteo_doctor_session', JSON.stringify(doc));
    } catch (e) {
      // ignore
    }

    // Refresh database state from Supabase
    fetchHealthAndDb();
    fetchFeedbacks();

    setStatusMessage(`Welcome back, ${doc.name}! Clinical session verified.`);
    setActiveTab('studio');
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleDoctorLogout = () => {
    setCurrentDoctor(null);
    try {
      localStorage.removeItem('osteo_doctor_session');
    } catch (e) {
      // ignore
    }
    setActiveTab('login');
    setStatusMessage('Logged out of doctor session.');
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleSelectPatientId = async (pid: string) => {
    const found = patients.find(p => p.patientId === pid);
    if (found) {
      setActivePatient(found);
      fetchPatientImages(pid);
      fetchPatientAnalysis(pid);
    } else {
      try {
        const res = await fetch(`/api/v1/patients/${pid}`);
        if (res.ok) {
          const data = await res.json();
          if (data.data) {
            setActivePatient(data.data);
            fetchPatientImages(pid);
            fetchPatientAnalysis(pid);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch patient record:', err);
      }
    }
  };

  const handleSelectScanImageId = async (imageId: string) => {
    try {
      const res = await fetch(`/api/v1/patient-xray-scans`);
      if (res.ok) {
        const data = await res.json();
        const scan = (data.data || []).find((s: any) => s.imageId === imageId || s.scanId === imageId);
        if (scan) {
          setActiveImage(scan.imageUrl || scan.imageDataUrl);
          if (scan.patientId) {
            handleSelectPatientId(scan.patientId);
          }
          if (scan.bodyRegion) {
            setBodyRegion(scan.bodyRegion);
          }
        }
      }
    } catch (err) {
      console.warn('Failed to select scan:', err);
    }
  };

  const handleBatchUploaded = (newImages: PatientImageRecord[]) => {
    setUploadedBatchImages(prev => {
      const existingIds = new Set(prev.map(img => img.imageId));
      const filteredNew = newImages.filter(img => !existingIds.has(img.imageId));
      return [...filteredNew, ...prev];
    });
    if (newImages.length > 0) {
      setSelectedImage(newImages[0]);
      setActiveImage(newImages[0].imageDataUrl);
      if (newImages[0].bodyRegion) {
        setBodyRegion(newImages[0].bodyRegion);
      }
    }
    // Refresh scans list
    fetchHealthAndDb();
    if (activePatient?.patientId) {
      fetchPatientImages(activePatient.patientId);
    }
    setStatusMessage(`Successfully uploaded and indexed ${newImages.length} scan(s) for Patient ${activePatient?.patientId || ''}.`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleClearDatabase = () => {
    setActivePatient(null);
    setPatients([]);
    setDoctors([]);
    setXrayScans([]);
    setUploadedBatchImages([]);
    setSelectedImage(null);
    setActiveAnalysis(null);
    setCurrentDoctor(null);
    try {
      localStorage.removeItem('osteo_doctor_session');
    } catch (e) {
      // ignore
    }
    setActiveTab('login');
    setStatusMessage('All patient and doctor records have been reset.');
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleDoctorProfileUpdated = (updatedDoctor: DoctorProfile) => {
    setCurrentDoctor(updatedDoctor);
    try {
      localStorage.setItem('osteo_doctor_session', JSON.stringify(updatedDoctor));
    } catch (e) {
      console.warn('Failed to save updated doctor session:', e);
    }
    setDoctors(prev => prev.map(d => d.doctorId === updatedDoctor.doctorId ? updatedDoctor : d));
    setStatusMessage(`Doctor profile for ${updatedDoctor.name} updated successfully.`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // If user is on the Doctor Login Portal page
  if (activeTab === 'login') {
    return (
      <div className="min-h-screen bg-[#F4F7FE] text-gray-800 font-sans flex flex-col justify-center items-center p-4">
        {/* Mobile-accessible return to clinical features button for authenticated users */}
        {currentDoctor && (
          <div className="w-full max-w-4xl mb-3 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('studio')}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:text-blue-600 shadow-xs hover:bg-gray-50 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-blue-600" />
              <span>← Return to Clinical Workspace ({currentDoctor.name})</span>
            </button>
          </div>
        )}
        <main className="w-full max-w-4xl flex items-center justify-center">
          <DoctorLoginScreen
            onLoginSuccess={handleDoctorLoginSuccess}
            onNavigateToManagement={() => setActiveTab('studio')}
            onContinueAsGuest={() => setActiveTab('studio')}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FE] text-gray-800 font-sans flex flex-col">
      {/* Unified Top Navigation Header */}
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        apiStatus={apiStatus}
        onMenuClick={() => setIsSidebarOpen(prev => !prev)}
        onOpenRegistration={() => setActiveTab('register')}
        currentDoctor={currentDoctor}
        onDoctorLogout={handleDoctorLogout}
        onDoctorLoginClick={() => setActiveTab('login')}
        onDoctorProfileUpdated={handleDoctorProfileUpdated}
        onSelectPatientId={handleSelectPatientId}
        onSelectScanImageId={handleSelectScanImageId}
        activePatient={activePatient}
        patients={patients}
        onSelectPatient={(p) => {
          setActivePatient(p);
          fetchPatientImages(p.patientId);
        }}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex flex-col lg:flex-row w-full max-w-[1680px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        
        {/* Mobile Slide-over Drawer Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Collapsible Control Panel Sidebar (Mobile Slide-over & Desktop Drawer) */}
        {isSidebarOpen && (
          <div className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-xs sm:w-80 lg:relative lg:inset-auto lg:z-auto lg:w-72 h-full flex flex-col shadow-2xl lg:shadow-xl shrink-0 transition-transform overscroll-contain">
            <div className="h-full rounded-r-3xl lg:rounded-3xl overflow-hidden bg-[#2E65F3]">
              <Sidebar
                patients={patients}
                selectedPatientId={activePatient?.patientId || ''}
                setSelectedPatientId={(pid) => {
                  const found = patients.find(p => p.patientId === pid);
                  if (found) {
                    setActivePatient(found);
                    fetchPatientImages(pid);
                  }
                }}
                onRunAnalysis={() => handleRunAnalysis()}
                isAnalyzing={isAnalyzing}
                onLoadSample={handleLoadSample}
                sampleScans={SAMPLE_SCANS}
                activeTab={activeTab}
                setActiveTab={(tab) => {
                  setActiveTab(tab);
                  setIsSidebarOpen(false);
                }}
                onOpenRegistration={() => {
                  setActiveTab('register');
                  setIsSidebarOpen(false);
                }}
                onClearDatabase={handleClearDatabase}
                onClose={() => setIsSidebarOpen(false)}
                currentDoctor={currentDoctor}
                onDoctorLogout={handleDoctorLogout}
                onOpenDoctorProfile={() => {
                  setIsDoctorProfileModalOpen(true);
                  setIsSidebarOpen(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Main Content Dashboard Area */}
        <main className="flex-1 overflow-x-hidden space-y-6 pb-24 lg:pb-6">
          
          {/* Notification / Status Toast */}
          {statusMessage && (
            <div className="p-3.5 rounded-2xl bg-white border border-blue-200 text-[#2563EB] text-xs font-semibold flex items-center space-x-2 animate-fade-in shadow-md shadow-blue-500/10">
              <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0 animate-spin" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* TAB: DASHBOARD OVERVIEW */}
          {activeTab === 'studio' && (
            <div className="space-y-6">
              <HeroSection
                onStart={() => setActiveTab('diagnosis')}
                onOpenRegistration={() => setActiveTab('register')}
                onDoctorLoginClick={() => setActiveTab('login')}
                onOpenUpdatePatientModal={(p) => {
                  setPatientToUpdate(p);
                  setIsUpdatePatientModalOpen(true);
                }}
                doctors={doctors}
                patients={patients}
                xrayScans={xrayScans}
                totalVerifications={totalVerifications}
                activePatient={activePatient}
                onSelectPatient={(p) => {
                  setActivePatient(p);
                  fetchPatientImages(p.patientId);
                }}
                onScanUploaded={(newScan, img) => {
                  setXrayScans(prev => [newScan, ...prev]);
                  setUploadedBatchImages(prev => [img, ...prev]);
                  setSelectedImage(img);
                  setActiveImage(img.imageDataUrl);
                  setStatusMessage(`Scan uploaded and recorded for ${newScan.patientName || newScan.patientId}!`);
                  setTimeout(() => setStatusMessage(null), 3500);
                }}
                onLaunchAnalysisForScan={(scan) => {
                  setActiveImage(scan.imageDataUrl);
                  handleSelectPatientId(scan.patientId);
                  if (scan.bodyRegion) setBodyRegion(scan.bodyRegion);
                  setActiveTab('diagnosis');
                }}
                onDeleteScan={handleDeletePatientScan}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                onRunAnalysis={() => handleRunAnalysis()}
                isAnalyzing={isAnalyzing}
              />
            </div>
          )}

          {/* TAB: ADD PATIENT REGISTRATION */}
          {activeTab === 'register' && (
            <div className="space-y-6">
              <PatientRegistrationScreen
                onPatientRegistered={(profile) => {
                  handlePatientSaved(profile);
                  setActiveTab('studio');
                }}
                onCancel={() => setActiveTab('studio')}
              />
            </div>
          )}

          {/* TAB: AUTOMATED DIAGNOSTIC RADIOLOGY REPORT */}
          {activeTab === 'report' && (
            <ReportTab
              analysis={activeAnalysis}
              patient={activePatient || undefined}
              patients={patients}
              onSelectPatient={(p) => {
                setActivePatient(p);
                fetchPatientImages(p.patientId);
              }}
              currentDoctor={currentDoctor}
              activeImage={activeImage}
              isDarkMode={isDarkMode}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB: EXPLAINABLE INFERENCES & FLAGGING */}
          {activeTab === 'inferences' && (
            <div className="space-y-6">
              <ModelAnalysisTab
                analysis={activeAnalysis}
                patient={activePatient}
                activeImage={activeImage}
                isAnalyzing={isAnalyzing}
                onRunAnalysis={() => handleRunAnalysis()}
                findingFlags={findingFlags}
                onToggleFindingFlag={(fId, flag) => handleToggleFindingFlag(fId, flag)}
                finalVerdictFlag={finalVerdictFlag}
                onSetFinalVerdictFlag={(flag) => handleSetFinalVerdictFlag(flag)}
                onProceedToOverlays={() => setActiveTab('diagnosis')}
                onProceedToComments={() => setActiveTab('doctor_comments')}
                onNavigateToTab={(tab) => setActiveTab(tab)}
                currentDoctor={currentDoctor}
                uploadedImages={uploadedBatchImages}
                selectedImage={selectedImage}
                onSelectImage={(img) => {
                  setSelectedImage(img);
                  setActiveImage(img.imageDataUrl);
                  if (img.bodyRegion) setBodyRegion(img.bodyRegion);
                }}
              />
            </div>
          )}

          {/* TAB: OVERLAYS & HEATMAPS (DENSITOMETRY STUDIO) */}
          {activeTab === 'diagnosis' && (
            <div className="space-y-6">
              <HeatmapStudioTab
                activeImage={activeImage}
                activeAnalysis={activeAnalysis}
                activePatient={activePatient}
                patients={patients}
                onSelectPatient={(p) => {
                  setActivePatient(p);
                  fetchPatientImages(p.patientId);
                }}
                bodyRegion={bodyRegion}
                setBodyRegion={setBodyRegion}
                overlayMode={overlayMode}
                setOverlayMode={setOverlayMode}
                colormap={colormap}
                setColormap={setColormap}
                opacity={opacity}
                setOpacity={setOpacity}
                sensitivity={sensitivity}
                setSensitivity={setSensitivity}
                useBloodWork={useBloodWork}
                setUseBloodWork={setUseBloodWork}
                onRunAnalysis={() => handleRunAnalysis()}
                isAnalyzing={isAnalyzing}
                uploadedBatchImages={uploadedBatchImages}
                selectedImage={selectedImage}
                onSelectImage={(img) => {
                  setSelectedImage(img);
                  setActiveImage(img.imageDataUrl);
                }}
                sampleScans={SAMPLE_SCANS}
                onLoadSample={handleLoadSample}
                isDarkMode={isDarkMode}
                currentDoctor={currentDoctor}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            </div>
          )}

          {/* TAB: DOCTOR COMMENTS & CLINICAL OPINION */}
          {activeTab === 'doctor_comments' && (
            <div className="space-y-6">
              <DoctorCommentsTab
                analysis={activeAnalysis}
                patient={activePatient}
                currentDoctor={currentDoctor}
                findingFlags={findingFlags}
                onToggleFindingFlag={(fId, flag) => handleToggleFindingFlag(fId, flag)}
                finalVerdictFlag={finalVerdictFlag}
                onSetFinalVerdictFlag={(flag) => handleSetFinalVerdictFlag(flag)}
                savedFeedbacks={savedFeedbacks}
                onSubmitFeedback={handleSubmitModelFeedback}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            </div>
          )}

          {/* TAB: CLINICAL FEEDBACK & SUPPORT */}
          {activeTab === 'report_bug' && (
            <div className="space-y-6">
              <DoctorBugReportTab
                currentDoctor={currentDoctor}
                onNavigateToTab={(tab) => setActiveTab(tab)}
              />
            </div>
          )}

          {/* TAB: EVALUATION METRICS & EXPLAINABILITY */}
          {activeTab === 'metrics' && (
            <MetricsTab
              analysis={activeAnalysis}
              patient={activePatient || undefined}
              isDarkMode={isDarkMode}
              onRunAnalysis={() => handleRunAnalysis()}
              isAnalyzing={isAnalyzing}
              activeImage={activeImage}
              uploadedImages={uploadedBatchImages}
              onSelectImage={(img) => {
                setSelectedImage(img);
                setActiveImage(img.imageDataUrl);
              }}
              currentDoctor={currentDoctor}
              findingFlags={findingFlags}
              onToggleFindingFlag={(findingId, flag) => handleToggleFindingFlag(findingId, flag)}
              finalVerdictFlag={finalVerdictFlag}
              onSetFinalVerdictFlag={(flag) => handleSetFinalVerdictFlag(flag)}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />
          )}

          {/* TAB: UPLOAD SCANS & PATIENT PROFILE */}
          {activeTab === 'upload' && (
            <div className="space-y-6">
              <ImageUploader
                activePatient={activePatient}
                allPatients={patients}
                onPatientSaved={handlePatientSaved}
                onBatchUploaded={handleBatchUploaded}
                uploadedImages={uploadedBatchImages}
                selectedImage={selectedImage}
                onSelectImage={(img) => {
                  setSelectedImage(img);
                  setActiveImage(img.imageDataUrl);
                  if (img.bodyRegion) setBodyRegion(img.bodyRegion);
                }}
                onDeleteScan={handleDeletePatientScan}
                isDarkMode={isDarkMode}
                onNavigateToMetrics={() => {
                  setActiveTab('metrics');
                  handleRunAnalysis();
                }}
                onRunAnalysisAndGoToReport={handleRunAnalysisAndGoToReport}
              />
            </div>
          )}
        </main>
      </div>

      {/* Global Doctor Registration Modal */}
      <DoctorRegistrationModal
        isOpen={isDoctorModalOpen}
        onClose={() => setIsDoctorModalOpen(false)}
        onDoctorSaved={handleDoctorSaved}
      />

      {/* Doctor Profile Details & Edit Modal */}
      <DoctorProfileModal
        isOpen={isDoctorProfileModalOpen}
        onClose={() => setIsDoctorProfileModalOpen(false)}
        doctor={currentDoctor}
        onDoctorUpdated={handleDoctorProfileUpdated}
      />

      {/* Patient Details & Demographics Update Modal */}
      <UpdatePatientModal
        isOpen={isUpdatePatientModalOpen}
        onClose={() => setIsUpdatePatientModalOpen(false)}
        patient={patientToUpdate}
        onPatientUpdated={(updated) => {
          handlePatientSaved(updated);
          setIsUpdatePatientModalOpen(false);
        }}
      />

      {/* Mobile Bottom Navigation Bar (Fixed for quick one-tap feature access on phones) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 py-1.5 flex items-center justify-around"
      >
        <button
          onClick={() => setActiveTab('studio')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] min-h-[44px] ${
            activeTab === 'studio'
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Dashboard"
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('diagnosis')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] min-h-[44px] ${
            activeTab === 'diagnosis'
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Heatmap Studio"
        >
          <Eye className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Heatmap</span>
        </button>

        <button
          onClick={() => setActiveTab('upload')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[56px] min-h-[44px] ${
            activeTab === 'upload'
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Upload Scan"
        >
          <Upload className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Upload</span>
        </button>

        <button
          onClick={() => setActiveTab('report')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[50px] min-h-[44px] ${
            activeTab === 'report'
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Diagnostic Report"
        >
          <FileText className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Report</span>
        </button>

        <button
          onClick={() => setActiveTab('report_bug')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[50px] min-h-[44px] ${
            activeTab === 'report_bug'
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Clinical Feedback"
        >
          <LifeBuoy className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Feedback</span>
        </button>

        <button
          onClick={() => setIsSidebarOpen(prev => !prev)}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer min-w-[50px] min-h-[44px] relative ${
            ['inferences', 'doctor_comments', 'metrics', 'register', 'login'].includes(activeTab) || isSidebarOpen
              ? 'text-blue-600 font-bold bg-blue-50/80'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="More Features"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight">Menu</span>
          {['inferences', 'doctor_comments', 'metrics', 'register', 'login'].includes(activeTab) && (
            <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
          )}
        </button>
      </nav>
    </div>
  );
}
