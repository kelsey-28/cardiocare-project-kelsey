
import React from 'react';
import { LayoutDashboard, Users, FileText, Bell, ShieldAlert, Cpu } from 'lucide-react';
import { Patient, RiskLevel } from './types';

export const MOCK_PATIENTS: Patient[] = [
  {
    id: "P-1092",
    name: "John Doe",
    age: 68,
    gender: "Male",
    room: "ICU-04",
    admissionDate: "2023-10-24",
    currentRisk: 82,
    status: RiskLevel.CRITICAL,
    history: ["Hypertension", "Type 2 Diabetes", "MI (2019)"]
  },
  {
    id: "P-2144",
    name: "Sarah Jenkins",
    age: 72,
    gender: "Female",
    room: "Ward-12",
    admissionDate: "2023-10-26",
    currentRisk: 14,
    status: RiskLevel.STABLE,
    history: ["Atrial Fibrillation"]
  },
  {
    id: "P-3051",
    name: "Robert Smith",
    age: 55,
    gender: "Male",
    room: "ICU-02",
    admissionDate: "2023-10-25",
    currentRisk: 45,
    status: RiskLevel.MODERATE,
    history: ["CAD", "Chronic Smokers Lung"]
  }
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Triage Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'patients', label: 'Patient Registry', icon: <Users className="w-4 h-4" /> },
  { id: 'reports', label: 'Clinical Reports', icon: <FileText className="w-4 h-4" /> },
  { id: 'alerts', label: 'Alert History', icon: <Bell className="w-4 h-4" /> },
  { id: 'architecture', label: 'System Design', icon: <Cpu className="w-4 h-4" /> }
];
