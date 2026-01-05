
export enum ContentType {
  NEWS = 'NEWS',
  SCAM = 'SCAM',
  GENERAL = 'GENERAL'
}

export interface AnalysisResult {
  trustScore: number;
  verdict: 'SAFE' | 'WARNING' | 'DANGER';
  explanation: string;
  hindiExplanation: string;
  detectedType: ContentType;
  indicators: string[];
  translatedExplanation?: string; // For dynamic language switching
  sources?: { title: string; uri: string }[];
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}
