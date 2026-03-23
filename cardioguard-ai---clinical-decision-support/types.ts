
export enum RiskLevel {
  STABLE = "Stable",
  MODERATE = "Moderate",
  CRITICAL = "Critical"
}

export enum TriageStatus {
  ROUTINE = "Routine",
  URGENT = "Urgent",
  EMERGENCY = "Emergency"
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  room: string;
  admissionDate: string;
  currentRisk: number;
  status: RiskLevel;
  history: string[];
}

export interface Alert {
  id: string;
  timestamp: string;
  patientName: string;
  patientId: string;
  riskScore: number;
  type: string;
  status: 'Unresolved' | 'Acknowledged';
}

export interface PredictionResult {
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  triage: TriageStatus;
  metrics: {
    hr: number;
    spo2: number;
    bp: string;
    rr: number;
  };
}
