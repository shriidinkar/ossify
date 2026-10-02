import { SampleScan } from '../types';

// Helper to create clean simulated SVG X-ray illustrations encoded as data URLs
function generateXrayDataUrl(type: 'femur' | 'spine' | 'wrist' | 'hip'): string {
  let svgContent = '';
  
  if (type === 'femur') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="#0b0f19"/>
      <filter id="blurFilter"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"/></filter>
      
      <!-- Background pelvic tissue -->
      <path d="M 50 100 Q 180 180 280 220 L 260 300 Q 150 250 50 200 Z" fill="#1e293b" opacity="0.4" filter="url(#blurFilter)"/>
      <path d="M 550 100 Q 420 180 320 220 L 340 300 Q 450 250 550 200 Z" fill="#1e293b" opacity="0.3" filter="url(#blurFilter)"/>
      
      <!-- Femoral Head -->
      <circle cx="210" cy="220" r="55" fill="#e2e8f0" opacity="0.85" filter="url(#blurFilter)"/>
      <circle cx="210" cy="220" r="48" fill="#cbd5e1" opacity="0.9"/>
      <!-- Neck region (osteoporotic thinning) -->
      <path d="M 210 220 L 310 320 L 350 360 L 280 390 L 240 320 Z" fill="#cbd5e1" opacity="0.6" filter="url(#blurFilter)"/>
      <!-- Greater Trochanter -->
      <path d="M 330 300 Q 380 330 360 400 L 320 420 Z" fill="#e2e8f0" opacity="0.8" filter="url(#blurFilter)"/>
      <!-- Femoral Shaft -->
      <path d="M 280 390 L 320 420 L 300 580 L 250 580 Z" fill="#f1f5f9" opacity="0.88" filter="url(#blurFilter)"/>
      <!-- Cortical bone thick boundaries -->
      <path d="M 280 390 L 300 580" stroke="#f8fafc" stroke-width="12" fill="none" opacity="0.9"/>
      <path d="M 320 420 L 250 580" stroke="#94a3b8" stroke-width="8" fill="none" opacity="0.6"/>
      
      <!-- Trabecular mesh pattern -->
      <path d="M 180 200 Q 210 250 240 280 M 190 220 Q 230 240 270 310 M 210 180 Q 240 230 280 330" stroke="#64748b" stroke-width="1.5" stroke-dasharray="3,3" fill="none" opacity="0.4"/>
      
      <!-- X-ray grid lines and markers -->
      <line x1="50" y1="50" x2="100" y2="50" stroke="#38bdf8" stroke-width="2"/>
      <line x1="50" y1="50" x2="50" y2="100" stroke="#38bdf8" stroke-width="2"/>
      <text x="60" y="75" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">RIGHT FEMUR - PROXIMAL</text>
      <text x="500" y="75" fill="#94a3b8" font-family="monospace" font-size="12">R-LAT</text>
      <circle cx="210" cy="220" r="2" fill="#ef4444"/>
      <rect width="600" height="600" fill="white" filter="url(#noiseFilter)"/>
    </svg>`;
  } else if (type === 'spine') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="#090d16"/>
      <filter id="blurSpine"><feGaussianBlur stdDeviation="2.5"/></filter>
      
      <!-- L1 Vertebra -->
      <rect x="220" y="80" width="160" height="85" rx="12" fill="#cbd5e1" opacity="0.8" filter="url(#blurSpine)"/>
      <rect x="230" y="90" width="140" height="65" rx="8" fill="#94a3b8" opacity="0.6"/>
      
      <!-- Intervertebral Disc 1 -->
      <rect x="235" y="170" width="130" height="18" rx="4" fill="#334155" opacity="0.9"/>
      
      <!-- L2 Vertebra -->
      <rect x="215" y="193" width="170" height="90" rx="12" fill="#e2e8f0" opacity="0.8" filter="url(#blurSpine)"/>
      
      <!-- Intervertebral Disc 2 -->
      <rect x="230" y="288" width="140" height="20" rx="4" fill="#334155" opacity="0.9"/>
      
      <!-- L3 Vertebra (Biconcave wedging / osteopenic loss) -->
      <path d="M 210 313 Q 300 325 390 313 L 385 400 Q 300 388 215 400 Z" fill="#cbd5e1" opacity="0.7" filter="url(#blurSpine)"/>
      <path d="M 230 325 Q 300 335 370 325 L 365 388 Q 300 378 235 388 Z" fill="#64748b" opacity="0.5"/>
      
      <!-- Intervertebral Disc 3 -->
      <rect x="225" y="405" width="150" height="22" rx="4" fill="#334155" opacity="0.9"/>
      
      <!-- L4 Vertebra -->
      <rect x="205" y="432" width="190" height="95" rx="14" fill="#e2e8f0" opacity="0.85" filter="url(#blurSpine)"/>
      
      <!-- Annotations -->
      <text x="160" y="130" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">L1</text>
      <text x="160" y="240" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">L2</text>
      <text x="150" y="360" fill="#f59e0b" font-family="monospace" font-size="14" font-weight="bold">L3 (Wedged)</text>
      <text x="160" y="485" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">L4</text>
      
      <text x="40" y="560" fill="#94a3b8" font-family="monospace" font-size="12">LUMBAR SPINE L1-L4 AP VIEW</text>
    </svg>`;
  } else if (type === 'wrist') {
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="#080c14"/>
      <filter id="blurWrist"><feGaussianBlur stdDeviation="2"/></filter>
      
      <!-- Radius Shaft -->
      <path d="M 200 550 L 210 260 Q 200 210 170 180 L 260 170 Q 280 220 280 550 Z" fill="#e2e8f0" opacity="0.9" filter="url(#blurWrist)"/>
      <!-- Ulna Shaft -->
      <path d="M 330 550 L 330 250 Q 340 210 370 190 L 410 200 Q 390 230 390 550 Z" fill="#cbd5e1" opacity="0.85" filter="url(#blurWrist)"/>
      
      <!-- Carpal bones cluster -->
      <ellipse cx="220" cy="120" rx="25" ry="18" fill="#e2e8f0" opacity="0.8" filter="url(#blurWrist)"/>
      <ellipse cx="280" cy="110" rx="20" ry="22" fill="#e2e8f0" opacity="0.8" filter="url(#blurWrist)"/>
      <ellipse cx="340" cy="125" rx="22" ry="18" fill="#e2e8f0" opacity="0.8" filter="url(#blurWrist)"/>
      
      <!-- Distal Radius Cortical Ring -->
      <path d="M 170 180 L 260 170" stroke="#ffffff" stroke-width="6" opacity="0.95"/>
      
      <text x="50" y="50" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">DISTAL RADIUS (FOREARM)</text>
      <text x="50" y="75" fill="#10b981" font-family="monospace" font-size="12">STATUS: NORMAL BONE DENSITY</text>
    </svg>`;
  } else {
    // Hip
    svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%">
      <rect width="600" height="600" fill="#0a0e17"/>
      <filter id="blurHip"><feGaussianBlur stdDeviation="3"/></filter>
      
      <!-- Acetabulum / Pelvis -->
      <path d="M 100 150 Q 300 80 500 150 L 480 280 Q 300 220 120 280 Z" fill="#cbd5e1" opacity="0.75" filter="url(#blurHip)"/>
      
      <!-- Right Femur Head in Socket -->
      <circle cx="210" cy="270" r="60" fill="#f1f5f9" opacity="0.85" filter="url(#blurHip)"/>
      <path d="M 210 270 L 290 370 L 270 550 L 210 550 L 230 380 Z" fill="#cbd5e1" opacity="0.7" filter="url(#blurHip)"/>
      
      <!-- Left Femur Head in Socket -->
      <circle cx="390" cy="270" r="60" fill="#f1f5f9" opacity="0.85" filter="url(#blurHip)"/>
      <path d="M 390 270 L 310 370 L 330 550 L 390 550 L 370 380 Z" fill="#cbd5e1" opacity="0.7" filter="url(#blurHip)"/>
      
      <text x="50" y="50" fill="#38bdf8" font-family="monospace" font-size="14" font-weight="bold">BILATERAL HIP &amp; PELVIS DEXA SCAN</text>
    </svg>`;
  }

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgContent);
}

export const SAMPLE_SCANS: SampleScan[] = [
  {
    id: 'sample-01',
    title: 'Severe Femoral Neck Osteoporosis',
    bodyRegion: 'femoral_neck',
    patientName: 'Eleanor Vance',
    age: 72,
    gender: 'female',
    description: 'High-risk postmenopausal female with severe cortical thinning at Ward\'s triangle and trochanteric bone loss.',
    imageUrl: generateXrayDataUrl('femur'),
    presetAnalysis: {
      scanId: 'sample-01',
      patientId: 'PAT-7201',
      timestamp: '2026-08-08T10:30:00Z',
      bodyRegion: 'femoral_neck',
      bmdValue: 0.612,
      tScore: -3.2,
      zScore: -1.8,
      category: 'severe_osteoporosis',
      corticalThicknessMm: 2.1,
      trabecularBoneVolumeRatio: 14.2,
      fraxMajorOsteoporoticPct: 28.5,
      fraxHipFracturePct: 11.4,
      aiModelUsed: 'Gemma 4B / OsteoVision Engine',
      densityZones: [
        {
          id: 'zone-1',
          name: "Ward's Triangle",
          x: 35,
          y: 38,
          radius: 14,
          severity: 'severe',
          densityReductionPct: 42.5,
          description: 'Marked loss of trabecular architecture in Ward\'s triangle region with severe radiolucency.'
        },
        {
          id: 'zone-2',
          name: 'Femoral Neck Cortex',
          x: 48,
          y: 52,
          radius: 18,
          severity: 'moderate',
          densityReductionPct: 31.0,
          description: 'Cortical thickness reduced below 2.5mm threshold; high mechanical stress failure risk.'
        },
        {
          id: 'zone-3',
          name: 'Greater Trochanter',
          x: 60,
          y: 58,
          radius: 16,
          severity: 'mild',
          densityReductionPct: 19.8,
          description: 'Mild endosteal resorption along posterior trochanteric boundary.'
        }
      ],
      diagnosticReport: {
        clinicalSummary: 'Radiographic scan of the right proximal femur displays profound bone mineral density loss meeting diagnostic criteria for Severe Osteoporosis (T-score -3.2).',
        radiographicFindings: [
          'Profound trabecular thinning and loss of secondary compressive trabeculae in Ward\'s triangle.',
          'Cortical thickness measured at 2.1 mm along superior femoral neck (normal >3.5 mm).',
          'Endosteal scalloping observed along the proximal femoral shaft.',
          'No visible acute cortical breakthrough fracture, but severe micro-fracture susceptibility detected.'
        ],
        densityLossAssessment: 'Severe focal density reduction (-42.5% vs age-matched normal) centered at Ward\'s triangle. Cortical bone volume exhibits a 38% deficit.',
        fractureRiskEvaluation: '10-Year FRAX risk calculates to 28.5% for major osteoporotic fracture and 11.4% for hip fracture. Falls prevention protocol required urgently.',
        recommendedInterventions: [
          'Initiate parenteral antiresorptive therapy (e.g. Zoledronic acid or Denosumab) or anabolic agent (Teriparatide/Romirosozumab).',
          'Daily supplementation: Calcium 1200 mg/day elemental, Vitamin D3 2000-4000 IU/day.',
          'Physical therapy consultation for weight-bearing gait stabilization and hip protector wearing.',
          'Repeat DEXA quantification in 12 months.'
        ],
        followUpMonths: 12
      }
    }
  },
  {
    id: 'sample-02',
    title: 'Lumbar Spine L1-L4 Osteopenia',
    bodyRegion: 'lumbar_spine',
    patientName: 'Robert Hayes',
    age: 64,
    gender: 'male',
    description: 'Anterior wedging deformity at L3 with generalized trabecular rarefaction across lumbar vertebrae L1-L4.',
    imageUrl: generateXrayDataUrl('spine'),
    presetAnalysis: {
      scanId: 'sample-02',
      patientId: 'PAT-6408',
      timestamp: '2026-08-07T14:15:00Z',
      bodyRegion: 'lumbar_spine',
      bmdValue: 0.885,
      tScore: -1.8,
      zScore: -0.9,
      category: 'osteopenia',
      corticalThicknessMm: 3.2,
      trabecularBoneVolumeRatio: 22.4,
      fraxMajorOsteoporoticPct: 14.2,
      fraxHipFracturePct: 3.8,
      aiModelUsed: 'Gemma 4B / OsteoVision Engine',
      densityZones: [
        {
          id: 'zone-l3',
          name: 'L3 Anterior Vertebral Body',
          x: 50,
          y: 58,
          radius: 20,
          severity: 'moderate',
          densityReductionPct: 24.6,
          description: 'Biconcave endplate compression with anterior trabecular loss.'
        },
        {
          id: 'zone-l1',
          name: 'L1 Superior Endplate',
          x: 50,
          y: 20,
          radius: 12,
          severity: 'mild',
          densityReductionPct: 14.1,
          description: 'Mild endplate sclerosis with modest trabecular attenuation.'
        }
      ],
      diagnosticReport: {
        clinicalSummary: 'AP Radiograph of the Lumbar Spine (L1-L4) shows moderate bone density reduction consistent with Osteopenia (T-score -1.8).',
        radiographicFindings: [
          'Average vertebral body BMD measured at L1-L4 is 0.885 g/cm².',
          'Mild anterior height loss (<15%) noted at L3 vertebral body, representing early structural collapse.',
          'Intervertebral disc spaces maintained without acute narrowing.',
          'Posterior element mineralization preserved.'
        ],
        densityLossAssessment: 'Moderate trabecular rarefaction localized primarily at L3 (-24.6% reduction). L1, L2, and L4 demonstrate early stage osteopenia.',
        fractureRiskEvaluation: '10-Year FRAX risk is 14.2% for major osteoporotic fracture and 3.8% for hip fracture.',
        recommendedInterventions: [
          'Lifestyle and nutritional optimization: Calcium 1000 mg/day, Vitamin D3 2000 IU/day.',
          'Back strengthening core exercise program.',
          'Serum 25-hydroxy Vitamin D, PTH, and bone turnover marker panel (CTX/P1NP).',
          'Follow-up DXA in 18-24 months.'
        ],
        followUpMonths: 18
      }
    }
  },
  {
    id: 'sample-03',
    title: 'Distal Radius Normal Bone Density',
    bodyRegion: 'distal_radius',
    patientName: 'Sofia Martinez',
    age: 48,
    gender: 'female',
    description: 'Normal cortical bone thickness and dense trabecular network in distal forearm radiograph.',
    imageUrl: generateXrayDataUrl('wrist'),
    presetAnalysis: {
      scanId: 'sample-03',
      patientId: 'PAT-4803',
      timestamp: '2026-08-05T09:00:00Z',
      bodyRegion: 'distal_radius',
      bmdValue: 0.740,
      tScore: +0.2,
      zScore: +0.4,
      category: 'normal',
      corticalThicknessMm: 4.5,
      trabecularBoneVolumeRatio: 32.1,
      fraxMajorOsteoporoticPct: 4.1,
      fraxHipFracturePct: 0.6,
      aiModelUsed: 'Gemma 4B / OsteoVision Engine',
      densityZones: [],
      diagnosticReport: {
        clinicalSummary: 'Right distal forearm radiograph demonstrates well-mineralized cortical and trabecular bone structure within Normal range (T-score +0.2).',
        radiographicFindings: [
          'Cortical margin of distal radius is smooth, thick, and well-defined (4.5 mm).',
          'Trabecular network shows uniform bone matrix density.',
          'No cortical erosion, subperiosteal resorption, or focal osteolysis detected.'
        ],
        densityLossAssessment: 'Zero significant density loss detected across scanned distal radius ROI.',
        fractureRiskEvaluation: '10-Year FRAX major osteoporotic fracture probability is minimal (4.1%).',
        recommendedInterventions: [
          'Maintain regular physical activity and balanced nutritional intake.',
          'Routine age-appropriate screening as per clinical guidelines.'
        ],
        followUpMonths: 36
      }
    }
  },
  {
    id: 'sample-04',
    title: 'Bilateral Hip Osteoporosis with Osteoarthritis',
    bodyRegion: 'total_hip',
    patientName: 'Arthur Pendelton',
    age: 79,
    gender: 'male',
    description: 'Bilateral total hip DEXA image revealing widespread femoral head osteoporosis accompanied by joint space narrowing.',
    imageUrl: generateXrayDataUrl('hip'),
    presetAnalysis: {
      scanId: 'sample-04',
      patientId: 'PAT-7904',
      timestamp: '2026-08-02T16:40:00Z',
      bodyRegion: 'total_hip',
      bmdValue: 0.655,
      tScore: -2.8,
      zScore: -1.2,
      category: 'osteoporosis',
      corticalThicknessMm: 2.4,
      trabecularBoneVolumeRatio: 16.8,
      fraxMajorOsteoporoticPct: 22.4,
      fraxHipFracturePct: 8.9,
      aiModelUsed: 'Gemma 4B / OsteoVision Engine',
      densityZones: [
        {
          id: 'zone-rhip',
          name: 'Right Femoral Head/Neck',
          x: 35,
          y: 45,
          radius: 18,
          severity: 'severe',
          densityReductionPct: 36.2,
          description: 'Subchondral bone rarefaction and femoral neck thinning.'
        },
        {
          id: 'zone-lhip',
          name: 'Left Femoral Head',
          x: 65,
          y: 45,
          radius: 16,
          severity: 'moderate',
          densityReductionPct: 28.4,
          description: 'Moderate bone loss with articular cartilage loss.'
        }
      ],
      diagnosticReport: {
        clinicalSummary: 'Bilateral Hip DEXA radiograph confirms Osteoporosis at the total hip (T-score -2.8) with co-existing degenerative osteoarthritis.',
        radiographicFindings: [
          'Total Hip BMD measured at 0.655 g/cm².',
          'Bilateral femoral head radiolucency with subchondral sclerosis.',
          'Joint space narrowing at superior acetabular domain.',
          'Cortical rim thinning observed across both femoral shafts.'
        ],
        densityLossAssessment: 'Profound bilateral density loss with -36.2% deficit on right femur and -28.4% on left femur.',
        fractureRiskEvaluation: 'High fracture probability: 22.4% 10-year risk for major fracture, 8.9% for hip fracture.',
        recommendedInterventions: [
          'First-line antiresorptive pharmacological treatment.',
          'Orthopedic evaluation for joint preservation vs surgical joint management.',
          'Comprehensive home fall hazard assessment.'
        ],
        followUpMonths: 12
      }
    }
  }
];
