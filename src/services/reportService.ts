import { IReportService } from '../types/services';
import { StructuredFinding, DraftGenAiReport } from '../types/analysis';

export class MockReportService implements IReportService {
  async generateDraftReport(
    findings: StructuredFinding,
    clinicalContext?: string
  ): Promise<DraftGenAiReport> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const isAbnormal = findings.abnormalityStatus === 'Abnormal';
    const regionName = findings.anatomicalRegion.charAt(0).toUpperCase() + findings.anatomicalRegion.slice(1);
    const sideName = findings.bodySide;
    const viewName = findings.projection;

    const findingsBullets = isAbnormal
      ? [
          `Target Examination: Plain radiograph of ${sideName} ${regionName} (${viewName} view).`,
          `Computer Vision Analysis: Abnormality pattern flagged with ${(findings.confidence * 100).toFixed(1)}% model certainty.`,
          `Saliency Corroboration: Neural attention gradient demonstrates focal clustering conforming to osseous structures.`,
          `Evidence Consistency Gate: Formally checked and verified against spatial boundaries.`,
        ]
      : [
          `Target Examination: Plain radiograph of ${sideName} ${regionName} (${viewName} view).`,
          `Computer Vision Analysis: Normal musculoskeletal appearance identified with ${(findings.confidence * 100).toFixed(1)}% model certainty.`,
          `Neural Attention Profile: Diffuse baseline gradient distribution with absence of focal pathological attention.`,
          `Evidence Consistency Gate: Satisfied.`,
        ];

    const impression = isAbnormal
      ? `Preliminary AI-assisted screening identifies an ABNORMAL radiographic study of the ${sideName} ${regionName}. Osseous / articular irregularity indicated. Prompt clinical correlation and professional radiological review are required.`
      : `Preliminary AI-assisted screening identifies an unremarkable NORMAL study of the ${sideName} ${regionName}. No gross skeletal abnormality recognized within the trained MURA model boundaries.`;

    const recommendations = isAbnormal
      ? [
          'Orthopedic clinical correlation and physical assessment recommended.',
          'Review against prior imaging studies and complementary radiographic views if clinically indicated.',
          'Mandatory human radiologist review prior to diagnostic or intervention decision.',
        ]
      : [
          'Routine clinical care and discharge if patient asymptomatic.',
          'Repeat examination if focal symptoms persist or clinical suspicion warrants.',
        ];

    return {
      reportId: `REP-${findings.caseId.replace('XR-', '')}`,
      reportTitle: 'AI-Assisted Preliminary Musculoskeletal Evaluation',
      clinicalIndication: clinicalContext || `Musculoskeletal evaluation of ${sideName} ${regionName} following clinical presentation.`,
      studyTechnique: `Single-view plain projection radiography (${viewName}), ${sideName} ${regionName}. Preprocessed and evaluated via ${findings.modelArchitecture}.`,
      findings: findingsBullets,
      impression,
      recommendations,
      generationPromptSummary: `Constrained reporting prompt conditioned strictly on structured findings [Case: ${findings.caseId}, Region: ${regionName}, Status: ${findings.abnormalityStatus}, Conf: ${(findings.confidence * 100).toFixed(1)}%]. Raw image pixels strictly isolated from LLM prompt context.`,
      temperature: 0.1,
      lexicalStrictnessPassed: true,
      disclaimer: 'PRELIMINARY / AI-ASSISTED OUTPUT — Decision-support screening tool. Not an autonomous clinical diagnosis. Must be reviewed by an authorized healthcare professional.',
    };
  }
}

export const reportService = new MockReportService();
