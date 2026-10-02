export type BodyRegion = 'femoral_neck' | 'lumbar_spine' | 'distal_radius' | 'total_hip';

export type DiagnosticCategory = 'normal' | 'osteopenia' | 'osteoporosis' | 'severe_osteoporosis';

export type OverlayMode = 'heatmap' | 'contour' | 'trabecular' | 'split' | 'raw';

export type Colormap = 'jet' | 'thermal' | 'plasma' | 'viridis' | 'bone';

export interface DensityLossZone {
  id: string;
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  radius: number;
  severity: 'mild' | 'moderate' | 'severe';
  densityReductionPct: number;
  description: string;
}

export interface DoctorFeedback {
  id: string;
  imageId: string;
  scanId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  rating: 'thumbs_up' | 'thumbs_down';
  comments: string;
  wordCount: number;
  verifiedAt: string;
  auditTrailHash?: string;
  gcsAuditUri?: string;
}

export interface DoctorProfile {
  doctorId: string; // PK
  name: string;
  title: string;
  department: string;
  email?: string; // Registered email for security alerts and password reset
  phone?: string; // Registered phone number for OTP verification
  imageUrl?: string;
  experienceYears?: number;
  patientCount?: number;
  passcode?: string; // Security PIN / password (scrubbed on public responses)
  role?: 'doctor' | 'radiologist' | 'backend_developer' | 'management' | 'system_admin';
  createdAt: string;
}

export type BackendRole = 'management' | 'backend_developer';


export interface PatientXrayScan {
  scanId: string;
  patientId: string; // Foreign key referencing PatientProfile.patientId
  patientName?: string;
  imageId: string;
  filename: string;
  bodyRegion: BodyRegion;
  imageDataUrl: string;
  uploadedAt: string;
  folderId?: string;
  folderName?: string;
  gcsUri?: string;
}

export interface PatientImageRecord {
  imageId: string;
  patientId: string; // Foreign key referencing PatientProfile.patientId
  filename: string;
  bodyRegion: BodyRegion;
  imageDataUrl: string;
  uploadedAt: string;
  folderId?: string;
  folderName?: string;
  gcsUri?: string;
}

export interface EvaluationMetricsData {
  category: DiagnosticCategory;
  sensitivity: number; // %
  specificity: number; // %
  precision: number;   // %
  recall: number;      // %
  f1Score: number;
  aucRoc: number;
  dxaCorrelation: number; // R^2
  tpCount: number;
  fpCount: number;
  tnCount: number;
  fnCount: number;
}

export interface ExplainabilityData {
  gradcamFocusPoints: { x: number; y: number; intensity: number; label: string }[];
  trabecularDegradationIndex: number; // 0 - 100
  corticalLossVectorMm: number;
  attentionReasoning: string[];
}

export interface ImageAnalysisRecord {
  scanId: string;
  imageId: string;   // Foreign key referencing PatientImageRecord.imageId
  patientId: string; // Foreign key referencing PatientProfile.patientId
  timestamp: string;
  bodyRegion: BodyRegion;
  analysis: AnalysisResult;
  evaluationMetrics: EvaluationMetricsData;
  explainability: ExplainabilityData;
}

export interface AbnormalMarker {
  marker: string;
  value: number | string;
  unit: string;
  referenceRange: string;
  status: 'low' | 'normal' | 'high' | 'critical';
  clinicalImplication: string;
}

export interface BloodMarkerAnalysis {
  analyzedAt: string;
  reportId?: string;
  summary: string;
  abnormalMarkers: AbnormalMarker[];
  metabolicImpactOnBone: string;
  secondaryOsteoporosisSuspicion: 'low' | 'moderate' | 'high';
  boneTurnoverProfile: 'low_turnover' | 'normal_turnover' | 'high_turnover_resorptive' | 'uncoupled';
  recommendations: string[];
}

export interface PatientBloodWork {
  reportId: string; // PK
  patientId: string; // FK referencing PatientProfile.patientId
  filename?: string;
  reportDataUrl?: string; // Stored lab report document or image
  collectionDate: string;
  serumCalcium?: number; // mg/dL (Normal: 8.5 - 10.5)
  serumPhosphate?: number; // mg/dL (Normal: 2.5 - 4.5)
  vitaminD25OH?: number; // ng/mL (Deficient: <20, Insufficient: 20-29, Optimal: 30-100)
  alkalinePhosphataseALP?: number; // U/L (Normal: 44 - 147)
  parathyroidHormonePTH?: number; // pg/mL (Normal: 15 - 65)
  boneResorptionCTX?: number; // pg/mL (e.g. C-Telopeptide, Normal: 100 - 600)
  boneFormationP1NP?: number; // ug/L (e.g. Procollagen I N-terminal)
  creatinine?: number; // mg/dL
  eGFR?: number; // mL/min/1.73m2
  notes?: string;
  gcsUri?: string;
  uploadedAt: string;
}

export interface RadiologyPreliminaryScreen {
  anatomy_visible: string;
  hardware_present: string;
  bone_density_impression: 'appears normal' | 'mildly reduced' | 'moderately reduced' | 'severely reduced' | 'indeterminate (image quality/artifact/hardware obscures assessment)';
  qualitative_classification: 'Normal' | 'Osteopenia (suggestive)' | 'Osteoporosis (suggestive)' | 'Indeterminate';
  confidence: 'low' | 'medium' | 'high';
  key_visual_features: string;
  incidental_findings: string;
  caveats: string;
}

export interface AnalysisResult {
  scanId: string;
  imageId?: string;
  patientId: string;
  timestamp: string;
  bodyRegion: BodyRegion;
  bmdValue: number; // g/cm2
  tScore: number;
  zScore: number;
  category: DiagnosticCategory;
  corticalThicknessMm: number;
  trabecularBoneVolumeRatio: number; // BV/TV %
  fraxMajorOsteoporoticPct: number;
  fraxHipFracturePct: number;
  densityZones: DensityLossZone[];
  aiModelUsed: string;
  bloodWorkUsed?: boolean;
  bloodWorkId?: string;
  bloodMarkerAnalysis?: BloodMarkerAnalysis;
  preliminaryScreen?: RadiologyPreliminaryScreen;
  diagnosticReport: {
    clinicalSummary: string;
    radiographicFindings: string[];
    densityLossAssessment: string;
    fractureRiskEvaluation: string;
    recommendedInterventions: string[];
    followUpMonths: number;
  };
}

export interface PatientProfile {
  id: string;
  patientId: string;
  name: string;
  age: number;
  gender: 'female' | 'male' | 'other';
  bmi: number;
  previousFracture: boolean;
  parentHipFracture: boolean;
  currentSmoking: boolean;
  glucocorticoids: boolean;
  rheumatoidArthritis: boolean;
  secondaryOsteoporosis: boolean;
  alcoholUnitsPerDay: number;
  baselineBmd: number;
  priorDiagnosis?: string; // Patient-provided prior medical diagnosis / clinical history
  createdAt: string;
  updatedAt: string;
  gcsStorageUri?: string;
}

export interface ScanRecord {
  id: string;
  patientId: string;
  patientName: string;
  scanDate: string;
  bodyRegion: BodyRegion;
  imageUrl: string;
  bmdValue: number;
  tScore: number;
  category: DiagnosticCategory;
  aiReportSummary: string;
}

export type AIModelType = 'gemini_flash' | 'medgemma_4b';

export interface DoctorImageFindingFlag {
  findingId: string;
  findingTitle: string;
  aiInference: string;
  flag: 'correct' | 'wrong';
  doctorNote?: string;
}

export interface DoctorModelFeedback {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName: string;
  modelType: AIModelType;
  modelName: string;
  scanId: string;
  imageId?: string;
  // Per-image finding right/wrong flags
  imageFindingFlags?: DoctorImageFindingFlag[];
  findingFlags?: Record<string, 'correct' | 'wrong'>;
  // Final patient verdict right/wrong flag
  finalVerdictFlag: 'correct' | 'wrong';
  finalVerdictAI?: string;
  // Doctor comments (0 - 200 words)
  doctorComments?: string;
  comments?: string;
  commentsWordCount?: number;
  wordCount?: number;
  submittedAt?: string;
  createdAt?: string;
}

export interface ModelComparisonData {
  patientId: string;
  patientName: string;
  patientAge?: number;
  patientGender?: 'female' | 'male' | 'other';
  baselineBmd?: number;
  geminiAnalysis?: AnalysisResult;
  medgemmaAnalysis?: AnalysisResult;
  geminiFeedback?: DoctorModelFeedback;
  medgemmaFeedback?: DoctorModelFeedback;
  modelA?: {
    modelType: AIModelType;
    modelName: string;
    analysis: AnalysisResult;
    doctorFeedback?: DoctorModelFeedback;
    latencyMs: number;
    confidenceScore: number;
    falsePositiveFlagCount: number;
  };
  modelB?: {
    modelType: AIModelType;
    modelName: string;
    analysis: AnalysisResult;
    doctorFeedback?: DoctorModelFeedback;
    latencyMs: number;
    confidenceScore: number;
    falsePositiveFlagCount: number;
  };
  agreementScorePct?: number;
  comparisonSummary?: string;
}

export interface SampleScan {
  id: string;
  title: string;
  bodyRegion: BodyRegion;
  patientName: string;
  age: number;
  gender: 'female' | 'male';
  description: string;
  imageUrl: string;
  presetAnalysis: AnalysisResult;
}

export type BugSeverity = 'low' | 'medium' | 'high' | 'critical';
export type BugStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type BugCategory = 
  | 'radiograph_upload'
  | 'ai_heatmap_inference'
  | 'patient_records'
  | 'bloodwork_panel'
  | 'report_export'
  | 'mobile_ui'
  | 'authentication'
  | 'dxa_metrics_calc'
  | 'patient_demographics'
  | 'doctor_account_auth'
  | 'general_system'
  | 'other';

export interface DoctorBugReport {
  id: string; // e.g. BUG-1001
  doctorId?: string;
  doctorName: string;
  doctorEmail?: string;
  title: string;
  category: BugCategory;
  severity: BugSeverity;
  description: string;
  stepsToReproduce?: string;
  expectedBehavior?: string;
  actualBehavior?: string;
  systemInfo?: {
    browser?: string;
    os?: string;
    viewport?: string;
    userAgent?: string;
    url?: string;
    activePatientId?: string;
  };
  attachmentUrl?: string;
  status: BugStatus;
  backendNotes?: string;
  createdAt: string;
  updatedAt?: string;
}
