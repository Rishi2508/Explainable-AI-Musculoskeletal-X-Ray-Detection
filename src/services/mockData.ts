import {
  AnalysisRecord,
  MuraAnatomyRegion,
  RadiographicProjection,
  BodySide,
  AbnormalityPrediction,
} from '../types/analysis';

// High-fidelity SVG renderers to provide realistic X-Ray visualizations without external assets
export function generateRadiographSvg(
  anatomy: MuraAnatomyRegion,
  status: AbnormalityPrediction = 'Normal',
  view: RadiographicProjection = 'AP',
  side: BodySide = 'Right'
): string {
  const sideLetter = side === 'Left' ? 'L' : 'R';
  let boneElements = '';
  let hotspotX = 256;
  let hotspotY = 240;
  void hotspotX;
  void hotspotY;

  switch (anatomy) {
    case 'wrist':
      hotspotX = 260;
      hotspotY = 270;
      boneElements = `
        <!-- Radius & Ulna -->
        <path d="M 200 480 L 205 320 Q 205 280 220 270 L 240 270 L 245 480 Z" fill="#b0bcc9" opacity="0.85" filter="url(#boneGlow)"/>
        <path d="M 270 480 L 268 310 Q 268 280 290 275 L 305 285 L 295 480 Z" fill="#b0bcc9" opacity="0.8" filter="url(#boneGlow)"/>
        <!-- Carpal bones cluster -->
        <ellipse cx="235" cy="245" rx="14" ry="10" fill="#c4d3e3" opacity="0.85"/>
        <ellipse cx="265" cy="242" rx="13" ry="9" fill="#c4d3e3" opacity="0.85"/>
        <ellipse cx="230" cy="225" rx="12" ry="11" fill="#c4d3e3" opacity="0.85"/>
        <ellipse cx="255" cy="220" rx="13" ry="10" fill="#c4d3e3" opacity="0.85"/>
        <ellipse cx="280" cy="230" rx="11" ry="12" fill="#c4d3e3" opacity="0.85"/>
        <!-- Metacarpals base -->
        <path d="M 205 200 L 210 120 L 222 120 L 225 200 Z" fill="#9db0c4" opacity="0.8"/>
        <path d="M 230 195 L 235 105 L 247 105 L 248 195 Z" fill="#a8bdd4" opacity="0.85"/>
        <path d="M 252 195 L 255 100 L 267 100 L 268 195 Z" fill="#a8bdd4" opacity="0.85"/>
        <path d="M 273 205 L 278 115 L 288 115 L 288 205 Z" fill="#9db0c4" opacity="0.8"/>
        <path d="M 293 220 L 305 140 L 315 145 L 305 225 Z" fill="#8da3b8" opacity="0.75"/>
        ${status === 'Abnormal' ? `
          <!-- Cortical Lucency / Irregularity Feature -->
          <line x1="210" y1="275" x2="242" y2="265" stroke="#ffe4e6" stroke-width="2.5" stroke-dasharray="3,2"/>
          <circle cx="230" cy="270" r="12" stroke="#f43f5e" stroke-width="1.5" fill="none" opacity="0.8"/>
        ` : ''}
      `;
      break;

    case 'shoulder':
      hotspotX = 230;
      hotspotY = 220;
      boneElements = `
        <!-- Clavicle -->
        <path d="M 120 130 Q 230 140 310 115 L 315 130 Q 230 155 120 145 Z" fill="#a4b7cc" opacity="0.85" filter="url(#boneGlow)"/>
        <!-- Scapula & Glenoid -->
        <path d="M 280 180 Q 290 230 330 330 L 260 260 Z" fill="#8ea2b8" opacity="0.75"/>
        <ellipse cx="280" cy="205" rx="14" ry="30" fill="#a3b8cd" opacity="0.8"/>
        <!-- Humeral head & shaft -->
        <circle cx="230" cy="210" r="42" fill="#bccfe3" opacity="0.9" filter="url(#boneGlow)"/>
        <path d="M 200 240 L 180 480 L 225 480 L 245 250 Z" fill="#a1b6cc" opacity="0.85"/>
        ${status === 'Abnormal' ? `
          <ellipse cx="240" cy="215" rx="18" ry="12" stroke="#f43f5e" stroke-width="1.8" fill="none" stroke-dasharray="2,2"/>
          <line x1="225" y1="205" x2="255" y2="235" stroke="#fff1f2" stroke-width="2"/>
        ` : ''}
      `;
      break;

    case 'elbow':
      hotspotX = 250;
      hotspotY = 240;
      boneElements = `
        <!-- Distal Humerus -->
        <path d="M 220 30 L 220 200 Q 210 240 260 235 Q 295 235 285 200 L 285 30 Z" fill="#a6bacc" opacity="0.85" filter="url(#boneGlow)"/>
        <!-- Joint Space -->
        <!-- Radius head & Ulna olecranon -->
        <path d="M 215 255 L 210 470 L 235 470 L 235 265 Z" fill="#9db2c7" opacity="0.8"/>
        <path d="M 245 250 L 245 470 L 275 470 L 275 250 Q 260 240 245 250 Z" fill="#b1c4d6" opacity="0.9"/>
        <ellipse cx="225" cy="255" rx="12" ry="7" fill="#b9cce0" opacity="0.85"/>
        ${status === 'Abnormal' ? `
          <path d="M 235 242 Q 255 240 265 248" stroke="#f43f5e" stroke-width="2" fill="none"/>
          <circle cx="250" cy="245" r="10" stroke="#f43f5e" stroke-width="1.5" fill="none"/>
        ` : ''}
      `;
      break;

    case 'hand':
    case 'finger':
      hotspotX = 256;
      hotspotY = 190;
      boneElements = `
        <!-- Metacarpals & Phalanges -->
        <g stroke="#263445" stroke-width="1">
          <!-- Central ray (Phalanges) -->
          <rect x="246" y="80" width="18" height="42" rx="6" fill="#bccfe3" opacity="0.85"/>
          <rect x="245" y="130" width="20" height="50" rx="6" fill="#b4c7dc" opacity="0.85"/>
          <rect x="243" y="190" width="24" height="60" rx="7" fill="#a6bad0" opacity="0.9"/>
          <!-- Adjacent rays -->
          <rect x="210" y="110" width="16" height="40" rx="5" fill="#a6bad0" opacity="0.8"/>
          <rect x="208" y="160" width="18" height="50" rx="6" fill="#9eb3c9" opacity="0.8"/>
          <rect x="282" y="105" width="16" height="40" rx="5" fill="#a6bad0" opacity="0.8"/>
          <rect x="282" y="155" width="18" height="50" rx="6" fill="#9eb3c9" opacity="0.8"/>
          <!-- Metacarpal body -->
          <rect x="240" y="260" width="28" height="110" rx="8" fill="#8ea4bb" opacity="0.8"/>
        </g>
        ${status === 'Abnormal' ? `
          <ellipse cx="255" cy="185" rx="14" ry="10" stroke="#f43f5e" stroke-width="2" fill="none"/>
        ` : ''}
      `;
      break;

    case 'forearm':
    case 'humerus':
    default:
      hotspotX = 250;
      hotspotY = 250;
      boneElements = `
        <!-- Diaphyseal Shafts -->
        <path d="M 210 60 L 215 450 L 245 450 L 240 60 Z" fill="#a8bed4" opacity="0.85" filter="url(#boneGlow)"/>
        <path d="M 265 80 L 260 450 L 290 450 L 295 80 Z" fill="#9db3c9" opacity="0.8" filter="url(#boneGlow)"/>
        ${status === 'Abnormal' ? `
          <line x1="212" y1="240" x2="244" y2="245" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="2,2"/>
          <circle cx="230" cy="242" r="14" stroke="#f43f5e" stroke-width="1.5" fill="none"/>
        ` : ''}
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stop-color="#0a121c"/>
        <stop offset="70%" stop-color="#050a10"/>
        <stop offset="100%" stop-color="#010408"/>
      </radialGradient>
      <filter id="boneGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
      <filter id="noise" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" result="noise"/>
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.07 0"/>
        <feComposite in2="SourceGraphic" in="gl" operator="in"/>
      </filter>
    </defs>
    
    <!-- Background radiograph exposure chamber -->
    <rect width="512" height="512" fill="url(#vignette)"/>
    <rect width="512" height="512" fill="#ffffff" opacity="0.04" filter="url(#noise)"/>
    
    <!-- Soft tissue density envelope -->
    <ellipse cx="256" cy="260" rx="140" ry="210" fill="#2d3b4e" opacity="0.45" filter="url(#boneGlow)"/>
    
    <!-- Anatomical Bone Structures -->
    ${boneElements}
    
    <!-- Radiographic Collimation Marker -->
    <rect x="24" y="24" width="36" height="36" rx="4" fill="none" stroke="#60a5fa" stroke-width="1.5" opacity="0.8"/>
    <text x="42" y="49" fill="#93c5fd" font-family="monospace" font-size="20" font-weight="bold" text-anchor="middle">${sideLetter}</text>
    
    <!-- Study Projection & Region Tags -->
    <text x="24" y="80" fill="#64748b" font-family="monospace" font-size="11" font-weight="600">${anatomy.toUpperCase()} · ${view}</text>
    <text x="24" y="96" fill="#475569" font-family="monospace" font-size="9">STANFORD MURA REPO</text>
    
    <!-- Grid scale indicator -->
    <line x1="480" y1="400" x2="480" y2="480" stroke="#334155" stroke-width="2"/>
    <line x1="475" y1="400" x2="485" y2="400" stroke="#334155" stroke-width="2"/>
    <line x1="475" y1="480" x2="485" y2="480" stroke="#334155" stroke-width="2"/>
    <text x="470" y="445" fill="#64748b" font-family="monospace" font-size="9" text-anchor="end">50 mm</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Generate realistic Grad-CAM heatmaps
export function generateHeatmapSvg(
  anatomy: MuraAnatomyRegion,
  status: AbnormalityPrediction
): string {
  let cx = 250;
  let cy = 250;
  let r = 80;

  if (anatomy === 'wrist') {
    cx = 245;
    cy = 265;
    r = 75;
  } else if (anatomy === 'shoulder') {
    cx = 235;
    cy = 215;
    r = 90;
  } else if (anatomy === 'elbow') {
    cx = 250;
    cy = 245;
    r = 70;
  } else if (anatomy === 'finger' || anatomy === 'hand') {
    cx = 255;
    cy = 190;
    r = 65;
  }

  const colorPeak = status === 'Abnormal' ? '#ef4444' : '#10b981';
  const colorMid = status === 'Abnormal' ? '#f59e0b' : '#06b6d4';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="gradcamGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${colorPeak}" stop-opacity="0.85"/>
        <stop offset="30%" stop-color="${colorPeak}" stop-opacity="0.65"/>
        <stop offset="60%" stop-color="${colorMid}" stop-opacity="0.45"/>
        <stop offset="85%" stop-color="#3b82f6" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
      </radialGradient>
      <filter id="smoothBlur">
        <feGaussianBlur stdDeviation="16"/>
      </filter>
    </defs>
    <rect width="512" height="512" fill="transparent"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gradcamGrad)" filter="url(#smoothBlur)"/>
    <!-- Secondary neural activation spill -->
    <circle cx="${cx + 25}" cy="${cy - 30}" r="${r * 0.6}" fill="url(#gradcamGrad)" filter="url(#smoothBlur)" opacity="0.6"/>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface PresetStudy {
  id: string;
  name: string;
  anatomy: MuraAnatomyRegion;
  projection: RadiographicProjection;
  bodySide: BodySide;
  expectedStatus: AbnormalityPrediction;
  description: string;
  indication: string;
  imageUrl: string;
}

export const PRESET_STUDIES: PresetStudy[] = [
  {
    id: 'preset-wrist-abnormal',
    name: 'Right Wrist — Radiocarpal Lucency Case',
    anatomy: 'wrist',
    projection: 'PA',
    bodySide: 'Right',
    expectedStatus: 'Abnormal',
    description: 'Post-trauma radiograph with cortical line disruption at distal radius.',
    indication: 'Fall on outstretched hand, persistent wrist pain and swelling.',
    imageUrl: generateRadiographSvg('wrist', 'Abnormal', 'PA', 'Right'),
  },
  {
    id: 'preset-wrist-normal',
    name: 'Left Wrist — Unremarkable Normal Study',
    anatomy: 'wrist',
    projection: 'PA',
    bodySide: 'Left',
    expectedStatus: 'Normal',
    description: 'Normal carpal arcs, intact radioulnar articulation, smooth cortical contours.',
    indication: 'Follow-up screening, minor sprain resolution.',
    imageUrl: generateRadiographSvg('wrist', 'Normal', 'PA', 'Left'),
  },
  {
    id: 'preset-shoulder-abnormal',
    name: 'Right Shoulder — Glenohumeral Disruption',
    anatomy: 'shoulder',
    projection: 'AP',
    bodySide: 'Right',
    expectedStatus: 'Abnormal',
    description: 'Acromioclavicular stress and humeral head alignment irregularity.',
    indication: 'High-impact collision in athletics, severe joint stiffness.',
    imageUrl: generateRadiographSvg('shoulder', 'Abnormal', 'AP', 'Right'),
  },
  {
    id: 'preset-elbow-normal',
    name: 'Left Elbow — Normal Anterior/Posterior Alignment',
    anatomy: 'elbow',
    projection: 'Lateral',
    bodySide: 'Left',
    expectedStatus: 'Normal',
    description: 'Intact radiocapitellar line, anterior humeral line preserved, no effusion.',
    indication: 'Pediatric elbow hyperflexion assessment.',
    imageUrl: generateRadiographSvg('elbow', 'Normal', 'Lateral', 'Left'),
  },
  {
    id: 'preset-hand-abnormal',
    name: 'Right Hand — Phalangeal Cortical Defect',
    anatomy: 'hand',
    projection: 'PA',
    bodySide: 'Right',
    expectedStatus: 'Abnormal',
    description: 'Proximal interphalangeal joint joint-space narrowing and cortical irregularity.',
    indication: 'Crush injury with focal tenderness over 3rd digit.',
    imageUrl: generateRadiographSvg('hand', 'Abnormal', 'PA', 'Right'),
  },
  {
    id: 'preset-forearm-normal',
    name: 'Right Forearm — Preserved Diaphyseal Anatomy',
    anatomy: 'forearm',
    projection: 'AP',
    bodySide: 'Right',
    expectedStatus: 'Normal',
    description: 'Parallel shafts of radius and ulna intact, no periosteal reaction.',
    indication: 'Forearm contusion screening.',
    imageUrl: generateRadiographSvg('forearm', 'Normal', 'AP', 'Right'),
  },
];

// Initial mock records for the Analysis History view
export const INITIAL_HISTORY_RECORDS: AnalysisRecord[] = [
  {
    analysisId: 'XR-2026-0491',
    createdAt: '2026-10-06T14:32:00Z',
    updatedAt: '2026-10-06T14:45:00Z',
    status: 'completed',
    originalImage: generateRadiographSvg('wrist', 'Abnormal', 'PA', 'Right'),
    originalFileName: 'MURA_patient0012_wrist_study1_negative.png',
    validatedImage: {
      isValid: true,
      fileFormat: 'image/png',
      fileSizeBytes: 1420500,
      width: 512,
      height: 512,
      isReadable: true,
      errors: [],
    },
    qualityStatus: {
      passed: true,
      blurScore: 92,
      resolutionScore: 98,
      contrastScore: 89,
      brightnessScore: 91,
      cropIntegrityScore: 95,
      details: {
        blurAcceptable: true,
        resolutionAcceptable: true,
        contrastAcceptable: true,
        cropAcceptable: true,
        formatSupported: true,
      },
    },
    preprocessingStatus: {
      completed: true,
      grayscaleApplied: true,
      targetResolution: '512x512',
      intensityNormalized: true,
      claheEnhanced: true,
      noiseFilterApplied: true,
      tensorShape: '[1, 3, 512, 512]',
      steps: [
        { name: 'Grayscale & Channel Normalization', description: '3-channel tensor alignment', status: 'completed', configValue: 'RGB-equivalent' },
        { name: 'Resolution Resampling', description: 'Bicubic interpolation to 512x512', status: 'completed', configValue: '512x512' },
        { name: 'Intensity Standardisation', description: 'Zero-mean unit-variance scaling', status: 'completed', configValue: 'μ=0, σ=1' },
        { name: 'CLAHE Contrast Optimization', description: 'Grid-limited adaptive histogram equalization', status: 'completed', configValue: 'clip=2.0, tile=8x8' },
      ],
    },
    anatomy: 'wrist',
    projection: 'PA',
    bodySide: 'Right',
    routingResult: {
      detectedRegion: 'wrist',
      regionConfidence: 0.98,
      detectedProjection: 'PA',
      projectionConfidence: 0.94,
      detectedSide: 'Right',
      sideConfidence: 0.91,
      requiresManualConfirmation: false,
      manualOverrideUsed: false,
      selectedPipelineModel: 'DenseNet-169-MURA-Wrist-V2',
    },
    prediction: 'Abnormal',
    confidence: 0.942,
    visionResult: {
      prediction: 'Abnormal',
      confidence: 0.942,
      normalProbability: 0.058,
      abnormalProbability: 0.942,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      featureDimension: 1664,
      inferenceTimeMs: 142,
      timestamp: '2026-10-06T14:34:10Z',
    },
    explanation: {
      method: 'Grad-CAM',
      heatmapImageUrl: generateHeatmapSvg('wrist', 'Abnormal'),
      overlayOpacity: 0.65,
      peakActivationCoordinates: { x: 245, y: 265 },
      attentionConcentrationRatio: 0.81,
      explanationSummary: 'Strong positive activation centered over distal radius and radiocarpal articulation boundary.',
      disclaimer: 'Model explanation reflects neural attention gradients and does NOT constitute ground-truth anatomical localization.',
    },
    evidenceStatus: {
      status: 'VERIFIED_CONSISTENT',
      consistencyScore: 0.93,
      isConsistentWithPrediction: true,
      passedSafetyGate: true,
      verificationNotes: [
        'Neural saliency aligns with anatomical skeletal structure of wrist.',
        'High activation corresponds to distal radial cortical region.',
        'No peripheral artifact interference detected.',
      ],
    },
    structuredFindings: {
      caseId: 'XR-2026-0491',
      anatomicalRegion: 'wrist',
      projection: 'PA',
      bodySide: 'Right',
      abnormalityStatus: 'Abnormal',
      confidence: 0.942,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      explainabilityMethod: 'Grad-CAM',
      evidenceStatus: 'VERIFIED_CONSISTENT',
      timestamp: '2026-10-06T14:35:00Z',
      clinicalCaveat: 'Preliminary study-level binary classification. MURA boundary excludes fracture localization or segmentation.',
    },
    generatedReport: {
      reportId: 'REP-2026-0491',
      reportTitle: 'AI-Assisted Preliminary Musculoskeletal Evaluation',
      clinicalIndication: 'Right wrist evaluation following acute trauma and local swelling.',
      studyTechnique: 'PA plain radiograph of right wrist; preprocessed via CLAHE standardisation.',
      findings: [
        'Anatomical Region: Right wrist (PA projection).',
        'Computer Vision Screening: Abnormal pattern detected with high decision confidence (94.2%).',
        'Explainability Gradient: Neural attention peak localizes to the distal radius/scaphoid interface.',
        'Evidence Verification: Safety audit passed with high saliency consistency.',
      ],
      impression: 'Preliminary AI screening indicates an ABNORMAL radiographic study of the right wrist. Suggestive of musculoskeletal abnormality warranting formal radiologist review.',
      recommendations: [
        'Correlate with dedicated lateral projection if not already obtained.',
        'Formal clinical correlation and radiologist sign-off required.',
      ],
      generationPromptSummary: 'Strict lexical template conditioned exclusively on verified structured finding object.',
      temperature: 0.1,
      lexicalStrictnessPassed: true,
      disclaimer: 'PRELIMINARY / AI-ASSISTED OUTPUT — Decision-support preliminary screening only. Does not replace professional clinical evaluation.',
    },
    safetyStatus: {
      passed: true,
      hallucinationDetected: false,
      unsupportedClaims: [],
      faithfulnessScore: 0.99,
      consistencyWithStructuredFindings: true,
      forbiddenDiagnosesChecked: ['comminuted fracture', 'osteosarcoma', 'ligament tear staging'],
      statusMessage: 'Report verified safe. All assertions adhere strictly to verified structured findings.',
    },
    reviewStatus: {
      decision: 'ACCEPTED',
      reviewerName: 'Dr. Sarah Lin, MD',
      reviewerRole: 'Radiologist',
      reviewedAt: '2026-10-06T14:45:00Z',
      clinicalFeedback: 'Concur with AI screening finding of abnormality at distal radius.',
      preliminarySignoffAcknowledged: true,
    },
  },
  {
    analysisId: 'XR-2026-0488',
    createdAt: '2026-10-05T11:15:00Z',
    updatedAt: '2026-10-05T11:22:00Z',
    status: 'completed',
    originalImage: generateRadiographSvg('shoulder', 'Abnormal', 'AP', 'Right'),
    originalFileName: 'MURA_patient0008_shoulder_study1_positive.png',
    validatedImage: {
      isValid: true,
      fileFormat: 'image/png',
      fileSizeBytes: 1530200,
      width: 512,
      height: 512,
      isReadable: true,
      errors: [],
    },
    qualityStatus: {
      passed: true,
      blurScore: 88,
      resolutionScore: 96,
      contrastScore: 92,
      brightnessScore: 89,
      cropIntegrityScore: 94,
      details: {
        blurAcceptable: true,
        resolutionAcceptable: true,
        contrastAcceptable: true,
        cropAcceptable: true,
        formatSupported: true,
      },
    },
    preprocessingStatus: {
      completed: true,
      grayscaleApplied: true,
      targetResolution: '512x512',
      intensityNormalized: true,
      claheEnhanced: true,
      noiseFilterApplied: true,
      tensorShape: '[1, 3, 512, 512]',
      steps: [
        { name: 'Grayscale & Channel Normalization', description: '3-channel tensor alignment', status: 'completed', configValue: 'RGB-equivalent' },
        { name: 'Resolution Resampling', description: 'Bicubic interpolation to 512x512', status: 'completed', configValue: '512x512' },
        { name: 'Intensity Standardisation', description: 'Zero-mean unit-variance scaling', status: 'completed', configValue: 'μ=0, σ=1' },
      ],
    },
    anatomy: 'shoulder',
    projection: 'AP',
    bodySide: 'Right',
    routingResult: {
      detectedRegion: 'shoulder',
      regionConfidence: 0.99,
      detectedProjection: 'AP',
      projectionConfidence: 0.96,
      detectedSide: 'Right',
      sideConfidence: 0.94,
      requiresManualConfirmation: false,
      manualOverrideUsed: false,
      selectedPipelineModel: 'DenseNet-169-MURA-Shoulder-V2',
    },
    prediction: 'Abnormal',
    confidence: 0.895,
    visionResult: {
      prediction: 'Abnormal',
      confidence: 0.895,
      normalProbability: 0.105,
      abnormalProbability: 0.895,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      featureDimension: 1664,
      inferenceTimeMs: 155,
      timestamp: '2026-10-05T11:18:22Z',
    },
    explanation: {
      method: 'Grad-CAM',
      heatmapImageUrl: generateHeatmapSvg('shoulder', 'Abnormal'),
      overlayOpacity: 0.65,
      peakActivationCoordinates: { x: 235, y: 215 },
      attentionConcentrationRatio: 0.77,
      explanationSummary: 'Neural activation focused on glenohumeral joint space and humeral head superior border.',
      disclaimer: 'Model explanation reflects neural attention gradients and does NOT constitute ground-truth anatomical localization.',
    },
    evidenceStatus: {
      status: 'VERIFIED_CONSISTENT',
      consistencyScore: 0.89,
      isConsistentWithPrediction: true,
      passedSafetyGate: true,
      verificationNotes: ['Activation focus aligns with humeral head alignment.'],
    },
    structuredFindings: {
      caseId: 'XR-2026-0488',
      anatomicalRegion: 'shoulder',
      projection: 'AP',
      bodySide: 'Right',
      abnormalityStatus: 'Abnormal',
      confidence: 0.895,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      explainabilityMethod: 'Grad-CAM',
      evidenceStatus: 'VERIFIED_CONSISTENT',
      timestamp: '2026-10-05T11:19:00Z',
      clinicalCaveat: 'Preliminary study-level binary classification within MURA dataset boundaries.',
    },
    generatedReport: {
      reportId: 'REP-2026-0488',
      reportTitle: 'AI-Assisted Preliminary Musculoskeletal Evaluation',
      clinicalIndication: 'Right shoulder pain after direct impact.',
      studyTechnique: 'AP radiograph of right shoulder.',
      findings: [
        'Anatomical Region: Right shoulder (AP view).',
        'Screening Prediction: Abnormal finding identified (89.5% confidence).',
        'Grad-CAM focus: Glenohumeral joint region.',
      ],
      impression: 'Preliminary screening indicates an ABNORMAL right shoulder study. Clinician review advised.',
      recommendations: ['Perform axillary view and clinical physical examination.'],
      generationPromptSummary: 'Ground truth findings template check passed.',
      temperature: 0.1,
      lexicalStrictnessPassed: true,
      disclaimer: 'PRELIMINARY / AI-ASSISTED OUTPUT — Decision-support preliminary screening only.',
    },
    safetyStatus: {
      passed: true,
      hallucinationDetected: false,
      unsupportedClaims: [],
      faithfulnessScore: 0.98,
      consistencyWithStructuredFindings: true,
      forbiddenDiagnosesChecked: ['rotator cuff tear', 'labral disruption'],
      statusMessage: 'Report verified safe.',
    },
    reviewStatus: {
      decision: 'ACCEPTED',
      reviewerName: 'Dr. Marcus Vance, MD',
      reviewerRole: 'Orthopedic Resident',
      reviewedAt: '2026-10-05T11:22:00Z',
      clinicalFeedback: 'Agreed with screening output; axillary projection ordered.',
      preliminarySignoffAcknowledged: true,
    },
  },
  {
    analysisId: 'XR-2026-0472',
    createdAt: '2026-10-04T09:40:00Z',
    updatedAt: '2026-10-04T09:48:00Z',
    status: 'completed',
    originalImage: generateRadiographSvg('elbow', 'Normal', 'Lateral', 'Left'),
    originalFileName: 'MURA_patient0003_elbow_study2_negative.png',
    validatedImage: {
      isValid: true,
      fileFormat: 'image/png',
      fileSizeBytes: 1390400,
      width: 512,
      height: 512,
      isReadable: true,
      errors: [],
    },
    qualityStatus: {
      passed: true,
      blurScore: 94,
      resolutionScore: 97,
      contrastScore: 91,
      brightnessScore: 90,
      cropIntegrityScore: 96,
      details: {
        blurAcceptable: true,
        resolutionAcceptable: true,
        contrastAcceptable: true,
        cropAcceptable: true,
        formatSupported: true,
      },
    },
    preprocessingStatus: {
      completed: true,
      grayscaleApplied: true,
      targetResolution: '512x512',
      intensityNormalized: true,
      claheEnhanced: true,
      noiseFilterApplied: true,
      tensorShape: '[1, 3, 512, 512]',
      steps: [
        { name: 'Grayscale & Channel Normalization', description: '3-channel tensor alignment', status: 'completed', configValue: 'RGB-equivalent' },
        { name: 'Resolution Resampling', description: 'Bicubic interpolation to 512x512', status: 'completed', configValue: '512x512' },
      ],
    },
    anatomy: 'elbow',
    projection: 'Lateral',
    bodySide: 'Left',
    routingResult: {
      detectedRegion: 'elbow',
      regionConfidence: 0.97,
      detectedProjection: 'Lateral',
      projectionConfidence: 0.95,
      detectedSide: 'Left',
      sideConfidence: 0.92,
      requiresManualConfirmation: false,
      manualOverrideUsed: false,
      selectedPipelineModel: 'DenseNet-169-MURA-Elbow-V2',
    },
    prediction: 'Normal',
    confidence: 0.965,
    visionResult: {
      prediction: 'Normal',
      confidence: 0.965,
      normalProbability: 0.965,
      abnormalProbability: 0.035,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      featureDimension: 1664,
      inferenceTimeMs: 138,
      timestamp: '2026-10-04T09:42:15Z',
    },
    explanation: {
      method: 'Grad-CAM',
      heatmapImageUrl: generateHeatmapSvg('elbow', 'Normal'),
      overlayOpacity: 0.55,
      peakActivationCoordinates: { x: 250, y: 245 },
      attentionConcentrationRatio: 0.72,
      explanationSummary: 'Diffused baseline attention across olecranon and coronoid structures without focal abnormality hotspot.',
      disclaimer: 'Model explanation reflects neural attention gradients and does NOT constitute ground-truth anatomical localization.',
    },
    evidenceStatus: {
      status: 'VERIFIED_CONSISTENT',
      consistencyScore: 0.96,
      isConsistentWithPrediction: true,
      passedSafetyGate: true,
      verificationNotes: ['Baseline attention distribution consistent with normal negative study.'],
    },
    structuredFindings: {
      caseId: 'XR-2026-0472',
      anatomicalRegion: 'elbow',
      projection: 'Lateral',
      bodySide: 'Left',
      abnormalityStatus: 'Normal',
      confidence: 0.965,
      modelArchitecture: 'DenseNet-169 (MURA Pre-trained Backbone)',
      explainabilityMethod: 'Grad-CAM',
      evidenceStatus: 'VERIFIED_CONSISTENT',
      timestamp: '2026-10-04T09:43:00Z',
      clinicalCaveat: 'Preliminary study-level binary classification within MURA dataset boundaries.',
    },
    generatedReport: {
      reportId: 'REP-2026-0472',
      reportTitle: 'AI-Assisted Preliminary Musculoskeletal Evaluation',
      clinicalIndication: 'Left elbow screening following minor hyperextension.',
      studyTechnique: 'Lateral radiograph of left elbow.',
      findings: [
        'Anatomical Region: Left elbow (Lateral view).',
        'Screening Prediction: Normal musculoskeletal presentation (96.5% confidence).',
        'Joint Space: Preserved radiocapitellar and ulnohumeral relations.',
      ],
      impression: 'Preliminary AI screening indicates an unremarkable NORMAL musculoskeletal appearance of the left elbow.',
      recommendations: ['Routine clinical follow-up as clinically indicated.'],
      generationPromptSummary: 'Strict negative study prompt template applied.',
      temperature: 0.1,
      lexicalStrictnessPassed: true,
      disclaimer: 'PRELIMINARY / AI-ASSISTED OUTPUT — Decision-support preliminary screening only.',
    },
    safetyStatus: {
      passed: true,
      hallucinationDetected: false,
      unsupportedClaims: [],
      faithfulnessScore: 1.0,
      consistencyWithStructuredFindings: true,
      forbiddenDiagnosesChecked: ['radial head occult fracture', 'effusion quantification'],
      statusMessage: 'Report verified safe.',
    },
    reviewStatus: {
      decision: 'ACCEPTED',
      reviewerName: 'Dr. Sarah Lin, MD',
      reviewerRole: 'Radiologist',
      reviewedAt: '2026-10-04T09:48:00Z',
      clinicalFeedback: 'Normal study confirmed.',
      preliminarySignoffAcknowledged: true,
    },
  },
];
