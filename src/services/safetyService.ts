import { ISafetyService } from '../types/services';
import { DraftGenAiReport, StructuredFinding, ReportSafetyCheckResult } from '../types/analysis';

export class MockSafetyService implements ISafetyService {
  async verifyReportSafety(
    draftReport: DraftGenAiReport,
    findings: StructuredFinding
  ): Promise<ReportSafetyCheckResult> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    // List of out-of-scope diagnoses that must never be introduced
    const forbiddenKeywords = [
      'comminuted fracture',
      'salter-harris type',
      'osteosarcoma',
      'ligamentous tear grade',
      'tumor stage',
      'septic arthritis',
      'displaced oblique shaft fracture',
      'severe spiral fracture',
    ];

    const fullReportText = (
      draftReport.impression +
      ' ' +
      draftReport.findings.join(' ') +
      ' ' +
      draftReport.recommendations.join(' ')
    ).toLowerCase();

    const detectedForbidden = forbiddenKeywords.filter((kw) => fullReportText.includes(kw));

    // Verify whether the report says Normal when finding was Abnormal or vice-versa
    const mentionsAbnormal = fullReportText.includes('abnormal');
    const statusConsistent =
      findings.abnormalityStatus === 'Abnormal' ? mentionsAbnormal : !fullReportText.includes('abnormal radiographic');

    const passed = detectedForbidden.length === 0 && statusConsistent;

    return {
      passed,
      hallucinationDetected: !passed,
      unsupportedClaims: detectedForbidden,
      faithfulnessScore: passed ? 0.99 : 0.45,
      consistencyWithStructuredFindings: statusConsistent,
      forbiddenDiagnosesChecked: forbiddenKeywords,
      statusMessage: passed
        ? 'Report passed all safety gates. Lexical content strictly grounded in verified findings.'
        : 'Safety check flagged hallucinated or unsupported medical claims.',
    };
  }
}

export const safetyService = new MockSafetyService();
