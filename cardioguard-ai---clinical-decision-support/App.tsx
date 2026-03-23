
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Activity, 
  Users, 
  FileText, 
  Bell, 
  Heart, 
  Thermometer, 
  Droplets, 
  Search,
  ChevronRight,
  ClipboardList,
  AlertTriangle,
  Clock,
  Printer,
  ShieldAlert,
  RefreshCcw,
  Plus,
  X,
  UserPlus,
  CheckCircle2,
  Cpu,
  Info
} from 'lucide-react';
import { MOCK_PATIENTS, NAV_ITEMS } from './constants';
import { Patient, RiskLevel, PredictionResult, TriageStatus, Alert } from './types';
import SignalChart from './components/SignalChart';
import BlockArchitecture from './components/BlockArchitecture';
import { generateClinicalReport } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState<Patient>(MOCK_PATIENTS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [report, setReport] = useState<{ [id: string]: string }>({});
  const [alertHistory, setAlertHistory] = useState<Alert[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientGender, setNewPatientGender] = useState('Male');

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [patients, searchQuery]);

  // Telemetry derived from selection
  const telemetry = useMemo((): PredictionResult => ({
    riskScore: selectedPatient.currentRisk,
    riskLevel: selectedPatient.status,
    confidence: 0.94,
    triage: selectedPatient.currentRisk > 70 ? TriageStatus.EMERGENCY : TriageStatus.ROUTINE,
    metrics: {
      hr: selectedPatient.status === RiskLevel.CRITICAL ? 104 : 72,
      spo2: selectedPatient.status === RiskLevel.CRITICAL ? 91 : 98,
      bp: selectedPatient.status === RiskLevel.CRITICAL ? "90/60" : "120/80",
      rr: 22
    }
  }), [selectedPatient]);

  const chartData = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      time: i,
      ecg: Math.sin(i * 0.8) * 0.5 + Math.random() * 0.1 + (i % 10 === 0 ? 1 : 0),
      hr: telemetry.metrics.hr + Math.sin(i * 0.1) * 5,
      spo2: telemetry.metrics.spo2 - Math.random()
    }));
  }, [telemetry]);

  // GLOBAL ALERT ENGINE: Monitors every patient in the registry every 5 seconds
  useEffect(() => {
    const monitorAll = () => {
      patients.forEach(p => {
        if (p.currentRisk > 70) {
          setAlertHistory(prev => {
            // Only add if not already present as an unresolved alert for this specific risk event
            const alreadyLogged = prev.some(a => a.patientId === p.id && a.status === 'Unresolved');
            if (alreadyLogged) return prev;

            const newAlert: Alert = {
              id: `AL-${p.id}-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              patientName: p.name,
              patientId: p.id,
              riskScore: p.currentRisk,
              type: "High HF Risk Detected",
              status: 'Unresolved'
            };
            return [newAlert, ...prev];
          });
        }
      });
    };

    const interval = setInterval(monitorAll, 5000);
    monitorAll(); // Run once immediately
    return () => clearInterval(interval);
  }, [patients]);

  const handleGenerateReport = async () => {
    setIsProcessing(true);
    const clinicalReport = await generateClinicalReport(selectedPatient, telemetry);
    setReport(prev => ({ ...prev, [selectedPatient.id]: clinicalReport }));
    setIsProcessing(false);
    setActiveTab('reports');
  };

  const handleAddPatient = () => {
    if (!newPatientName || !newPatientAge) return;
    
    // Assign a risk for testing (Critical risk to see alerts working)
    const risk = patients.length % 2 === 0 ? 84 : 22; 
    const status = risk > 70 ? RiskLevel.CRITICAL : RiskLevel.STABLE;

    const newP: Patient = {
      id: `P-${Math.floor(Math.random() * 9000) + 1000}`,
      name: newPatientName,
      age: parseInt(newPatientAge),
      gender: newPatientGender,
      room: `Ward-${Math.floor(Math.random() * 10) + 1}`,
      admissionDate: new Date().toISOString().split('T')[0],
      currentRisk: risk,
      status: status,
      history: ["New Admission", "AI Profiling Active"]
    };
    
    setPatients(prev => [...prev, newP]);
    setNewPatientName('');
    setNewPatientAge('');
    setIsAddModalOpen(false);
    setSelectedPatient(newP);
  };

  const acknowledgeAlert = (id: string) => {
    setAlertHistory(prev => prev.map(a => a.id === id ? { ...a, status: 'Acknowledged' as const } : a));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm fixed inset-y-0 hidden md:flex z-50">
        <div className="p-8 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-indigo-200 shadow-xl">
            <Heart className="text-white w-6 h-6 fill-current" />
          </div>
          <div>
            <h1 className="font-black text-indigo-950 leading-tight tracking-tighter text-xl">CardioGuard</h1>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Clinical AI Hub</p>
          </div>
        </div>

        <nav className="flex-1 p-6 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {item.icon}
              {item.label}
              {item.id === 'alerts' && alertHistory.filter(a => a.status === 'Unresolved').length > 0 && (
                <span className={`ml-auto w-5 h-5 flex items-center justify-center rounded-full text-[10px] ${activeTab === 'alerts' ? 'bg-white text-indigo-600' : 'bg-red-500 text-white animate-pulse'}`}>
                  {alertHistory.filter(a => a.status === 'Unresolved').length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 bg-slate-50/50 mt-auto">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs">CS</div>
                <div className="flex-1 min-w-0">
                   <p className="text-xs font-black truncate text-slate-900 tracking-tight">Clinical Staff</p>
                   <p className="text-[10px] text-slate-400 font-bold">Standard Mode</p>
                </div>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-12 pb-24">
        
        {activeTab === 'dashboard' && (
          <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-top-4 duration-700">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Diagnostic Triage</h2>
                <p className="text-slate-500 mt-2 font-medium">Monitoring hemodynamic stability for <span className="font-bold text-indigo-600 px-1.5 py-0.5 bg-indigo-50 rounded-lg">{selectedPatient.name}</span></p>
              </div>
              <div className="flex gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                <button className="px-5 py-2 text-[10px] font-black uppercase tracking-widest bg-indigo-600 text-white rounded-xl shadow-md">Real-time</button>
                <button className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Historical</button>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'HR', value: `${telemetry.metrics.hr}`, unit: 'BPM', icon: <Activity className="text-red-500" />, critical: telemetry.metrics.hr > 100 },
                    { label: 'SpO2', value: `${telemetry.metrics.spo2}`, unit: '%', icon: <Droplets className="text-blue-500" />, critical: telemetry.metrics.spo2 < 94 },
                    { label: 'BP', value: telemetry.metrics.bp, unit: 'mmHg', icon: <Thermometer className="text-emerald-500" />, critical: false },
                    { label: 'RR', value: `${telemetry.metrics.rr}`, unit: '/min', icon: <Clock className="text-indigo-500" />, critical: false }
                  ].map((stat, i) => (
                    <div key={i} className={`bg-white p-6 rounded-[2rem] border-2 transition-all duration-500 ${stat.critical ? 'border-red-100 bg-red-50/30' : 'border-slate-100 hover:border-indigo-100'} shadow-sm`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-2.5 bg-slate-50 rounded-xl">{stat.icon}</div>
                        {stat.critical && <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />}
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase">{stat.unit}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-black mt-1 tracking-widest uppercase">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <SignalChart data={chartData} type="ecg" title="Dynamic Electrocardiogram (Lead II)" />
                <SignalChart data={chartData} type="vitals" title="Vital Sign Cross-Correlation" />
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className={`p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden transition-all duration-700 ${telemetry.riskScore > 70 ? 'bg-red-600' : 'bg-slate-900'}`}>
                  <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -mr-24 -mt-24 blur-3xl" />
                  
                  <div className="relative z-10 text-white">
                    <div className="flex justify-between items-center mb-12">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full border border-white/10">
                        <ShieldAlert className="w-3.5 h-3.5 text-white" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{telemetry.triage}</span>
                      </div>
                      <p className="text-[10px] font-black text-white/40 tracking-widest uppercase">Index: {selectedPatient.id}</p>
                    </div>

                    <div className="text-center mb-12">
                      <div className="text-8xl font-black tracking-tighter mb-2">{telemetry.riskScore}<span className="text-4xl opacity-50">%</span></div>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Failure Risk Index</p>
                    </div>

                    <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-black text-lg border border-white/10">
                             {selectedPatient.name[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                             <h4 className="font-bold truncate text-lg">{selectedPatient.name}</h4>
                             <p className="text-xs text-white/50">{selectedPatient.age}y · {selectedPatient.gender} · {selectedPatient.room}</p>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Clinical Insight</h3>
                    <div className="p-1.5 bg-amber-50 rounded-lg"><Info className="w-4 h-4 text-amber-500" /></div>
                  </div>
                  <button 
                    onClick={handleGenerateReport}
                    disabled={isProcessing}
                    className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] text-sm font-black hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-indigo-200 disabled:opacity-50"
                  >
                    {isProcessing ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <ClipboardList className="w-5 h-5" />}
                    Generate Analysis
                  </button>
                  <p className="text-[11px] text-slate-400 font-medium leading-relaxed text-center px-4">
                    Uses multimodal foundation-guided learning to provide clinical narratives from sensor data.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'patients' && (
          <div className="max-w-6xl mx-auto animate-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Clinical Registry</h2>
                <p className="text-slate-500 mt-2 font-medium">Unit-wide cohort management and real-time risk tracking.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search Patient MRN..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 pr-6 py-4 bg-white border border-slate-200 rounded-[1.25rem] text-sm w-72 focus:ring-2 focus:ring-indigo-600 transition-all outline-none shadow-sm"
                  />
                </div>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-slate-900 text-white px-6 py-4 rounded-[1.25rem] hover:bg-black transition-all shadow-xl shadow-slate-200 flex items-center gap-2 font-black text-sm uppercase tracking-widest"
                >
                  <Plus className="w-5 h-5" />
                  Add
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Patient Details</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Risk Index</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Unit/Room</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Admission</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((p) => (
                    <tr 
                      key={p.id} 
                      className={`hover:bg-slate-50/50 transition-colors cursor-pointer group ${selectedPatient.id === p.id ? 'bg-indigo-50/30' : ''}`}
                      onClick={() => setSelectedPatient(p)}
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-300 ${selectedPatient.id === p.id ? 'bg-indigo-600 text-white rotate-6' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                            {p.name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-base">{p.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">MRN: {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <div className="w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-1000 ${p.currentRisk > 70 ? 'bg-red-500' : p.currentRisk > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                style={{ width: `${p.currentRisk}%` }}
                              />
                           </div>
                           <span className={`text-xs font-black ${p.currentRisk > 70 ? 'text-red-600' : 'text-slate-600'}`}>{p.currentRisk}%</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-slate-600">{p.room}</td>
                      <td className="px-8 py-6 text-xs font-medium text-slate-400">{p.admissionDate}</td>
                      <td className="px-8 py-6 text-right">
                        <button className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-5 py-2.5 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-10 animate-in fade-in duration-700">
            <div className="w-full lg:w-80 space-y-6 shrink-0">
               <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] px-2">Patient Files</h3>
               <div className="space-y-3">
                 {patients.map(p => (
                   <button 
                    key={p.id}
                    onClick={() => setSelectedPatient(p)}
                    className={`w-full text-left p-5 rounded-[1.5rem] border-2 transition-all duration-300 ${selectedPatient.id === p.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-2xl shadow-indigo-200 -translate-y-1' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'}`}
                   >
                     <div className="flex items-center justify-between mb-2">
                       <p className="text-sm font-black truncate">{p.name}</p>
                       {report[p.id] && <div className={`w-2 h-2 rounded-full ${selectedPatient.id === p.id ? 'bg-white' : 'bg-emerald-500'}`} />}
                     </div>
                     <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedPatient.id === p.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                       {report[p.id] ? "Analysis Generated" : "Telemetry Pending"}
                     </p>
                   </button>
                 ))}
               </div>
            </div>

            <div className="flex-1">
               <div className="bg-white p-10 md:p-16 rounded-[3rem] border border-slate-200 shadow-2xl min-h-[85vh] flex flex-col relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-full h-3 ${selectedPatient.currentRisk > 70 ? 'bg-red-500' : 'bg-indigo-600'}`} />
                  
                  <div className="flex justify-between items-start mb-16">
                    <div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-2">Clinical Assessment</h2>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">Authored by CardioGuard AI · Protocol v9.2</p>
                    </div>
                    <button className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-slate-100 transition-all text-slate-600 shadow-sm">
                      <Printer className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-12 mb-16 bg-slate-50/50 p-10 rounded-[2rem] border border-slate-100">
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Profile</p>
                      <p className="text-xl font-black text-slate-900 leading-none">{selectedPatient.name}</p>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{selectedPatient.age}Y · {selectedPatient.gender} · RM {selectedPatient.room}</p>
                    </div>
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Categorization</p>
                      <p className={`text-xl font-black leading-none ${selectedPatient.status === RiskLevel.CRITICAL ? 'text-red-600' : 'text-emerald-600'}`}>
                        {selectedPatient.status} ({selectedPatient.currentRisk}%)
                      </p>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider italic">Confidence: 94.2%</p>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-10 border-b border-slate-100 pb-4">
                       <ShieldAlert className={`w-5 h-5 ${selectedPatient.currentRisk > 70 ? 'text-red-500' : 'text-indigo-600'}`} />
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Consultant Level Insights</h3>
                    </div>
                    
                    <div className="text-slate-700 text-base leading-relaxed whitespace-pre-line prose prose-slate max-w-none">
                      {report[selectedPatient.id] || (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-8">
                            <FileText className="w-10 h-10 text-slate-200" />
                          </div>
                          <h4 className="font-black text-slate-800 text-lg mb-3">No Narrative Generated</h4>
                          <p className="text-slate-400 text-sm max-w-xs leading-relaxed">
                            Click <strong>"Generate Analysis"</strong> in the dashboard to initiate the temporal learning engine for this subject.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-end gap-10">
                     <div className="text-[10px] text-slate-400 font-medium leading-relaxed max-w-sm italic">
                       VALIDATION: This analysis utilizes biometric data streams and dilated 1D-CNN logic. 
                       Intended for decision support only. Final clinical sign-off required by Attending Physician.
                     </div>
                     <div className="text-right flex flex-col items-end">
                       <div className="w-48 h-12 border-b-2 border-slate-200 mb-2 opacity-50" />
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Digital Healthcare Signature</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter">System Alerts</h2>
                <p className="text-slate-500 mt-2 font-medium">Audit of all system-triggered clinical violations.</p>
              </div>
              <button 
                onClick={() => setAlertHistory([])}
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-600 transition-colors"
              >
                Reset Log
              </button>
            </div>

            {alertHistory.length > 0 ? (
              <div className="space-y-5">
                {alertHistory.map((alert) => (
                  <div key={alert.id} className={`p-8 rounded-[2.5rem] border bg-white shadow-xl shadow-slate-100/50 flex items-center gap-8 group transition-all duration-500 ${alert.status === 'Unresolved' ? 'border-red-100' : 'border-slate-100 opacity-60'}`}>
                    <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 ${alert.status === 'Unresolved' ? 'bg-red-500 text-white shadow-2xl shadow-red-200 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                      <AlertTriangle className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" />
                          {alert.timestamp}
                        </span>
                        <span className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border ${alert.status === 'Unresolved' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                          {alert.status}
                        </span>
                      </div>
                      <h4 className="font-black text-slate-900 text-xl tracking-tighter">{alert.type}</h4>
                      <p className="text-sm text-slate-500 leading-relaxed font-medium">
                        Patient <span className="text-slate-900 font-bold underline underline-offset-4 decoration-slate-200">{alert.patientName}</span> (ID: {alert.patientId}) 
                        reached a risk score of <span className="text-red-600 font-black">{alert.riskScore}%</span>. Immediate intervention warranted.
                      </p>
                    </div>
                    {alert.status === 'Unresolved' && (
                      <button 
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="px-6 py-4 bg-indigo-600 text-white rounded-[1.25rem] text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-10">
                   <Bell className="w-12 h-12 text-slate-100" />
                </div>
                <h3 className="font-black text-slate-900 text-2xl mb-2 tracking-tight">Monitoring Engine Clear</h3>
                <p className="text-slate-400 font-medium max-w-sm leading-relaxed">
                  All patients currently registered in the unit are operating within predefined safety boundaries.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="max-w-5xl mx-auto animate-in slide-in-from-top-8 duration-700">
            <BlockArchitecture />
          </div>
        )}

      </main>

      {/* Register Patient Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-slate-900/40 animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl p-12 border border-white animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Clinical Admission</h3>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.3em] mt-2">Initialize Sensor Suite</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-3 hover:bg-slate-50 rounded-full text-slate-400 transition-all">
                <X className="w-7 h-7" />
              </button>
            </div>
            
            <div className="space-y-8">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-3 block tracking-widest">Full Patient Name</label>
                <input 
                  type="text" 
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  placeholder="e.g. David Williams" 
                  className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-base font-bold outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-3 block tracking-widest">Age</label>
                  <input 
                    type="number" 
                    value={newPatientAge}
                    onChange={(e) => setNewPatientAge(e.target.value)}
                    placeholder="65" 
                    className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-base font-bold outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-3 block tracking-widest">Gender</label>
                  <select 
                    value={newPatientGender}
                    onChange={(e) => setNewPatientGender(e.target.value)}
                    className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-base font-bold outline-none focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all appearance-none"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              
              <button 
                onClick={handleAddPatient}
                className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-100 mt-6 flex items-center justify-center gap-4"
              >
                <UserPlus className="w-6 h-6" />
                Initialize Monitoring
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around p-4 z-50 shadow-2xl">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${activeTab === item.id ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
          >
            {item.icon}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
