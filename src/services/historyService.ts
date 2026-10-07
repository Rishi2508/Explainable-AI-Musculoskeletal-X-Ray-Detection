import { IHistoryService } from '../types/services';
import { AnalysisRecord } from '../types/analysis';
import { INITIAL_HISTORY_RECORDS } from './mockData';

const STORAGE_KEY = 'msk_xai_analysis_history';

export class MockHistoryService implements IHistoryService {
  private getStorage(): AnalysisRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as AnalysisRecord[];
      }
    } catch {
      // Fallback
    }
    // Initialize with mock records
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_HISTORY_RECORDS));
    return [...INITIAL_HISTORY_RECORDS];
  }

  private setStorage(items: AnalysisRecord[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  async getAllAnalyses(): Promise<AnalysisRecord[]> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return this.getStorage();
  }

  async getAnalysisById(analysisId: string): Promise<AnalysisRecord | null> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const list = this.getStorage();
    return list.find((item) => item.analysisId.toUpperCase() === analysisId.toUpperCase()) || null;
  }

  async saveAnalysis(analysis: AnalysisRecord): Promise<AnalysisRecord> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const list = this.getStorage();
    const existingIdx = list.findIndex((i) => i.analysisId === analysis.analysisId);
    if (existingIdx >= 0) {
      list[existingIdx] = { ...analysis, updatedAt: new Date().toISOString() };
    } else {
      list.unshift({ ...analysis, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    this.setStorage(list);
    return analysis;
  }

  async deleteAnalysis(analysisId: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const list = this.getStorage();
    const filtered = list.filter((i) => i.analysisId !== analysisId);
    this.setStorage(filtered);
    return true;
  }
}

export const historyService = new MockHistoryService();
