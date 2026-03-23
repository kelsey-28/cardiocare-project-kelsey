
import React from 'react';
import { Zap, Activity, BarChart3, ArrowRightLeft, ShieldCheck } from 'lucide-react';

const BlockArchitecture: React.FC = () => {
  return (
    <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-2xl font-black text-slate-900 mb-2">Technical Block Architecture</h2>
        <p className="text-slate-500">Multi-modal Foundation-Guided Temporal Learning Pipeline</p>
      </div>

      <div className="flex flex-col gap-12 items-center">
        {/* Input Layer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 w-full relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block">
            <div className="w-1 h-24 bg-slate-100 rounded-full" />
          </div>

          <div className="flex flex-col items-center gap-4">
             <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-center gap-3 w-full">
               <Activity className="w-6 h-6" />
               <div className="text-left">
                 <div className="text-xs font-black uppercase tracking-widest opacity-60">Input Modality A</div>
                 <div className="font-bold">Lead-II ECG (Waveform)</div>
               </div>
             </div>
             <div className="w-1 h-8 bg-slate-200" />
             <div className="p-6 bg-slate-900 text-white rounded-2xl w-full text-center font-bold text-sm shadow-xl">
               1D-CNN Encoder (Residual Blocks)
               <div className="text-[10px] text-slate-500 mt-1 uppercase font-normal">Morphology Extraction</div>
             </div>
          </div>

          <div className="flex flex-col items-center gap-4">
             <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100 flex items-center gap-3 w-full">
               <BarChart3 className="w-6 h-6" />
               <div className="text-left">
                 <div className="text-xs font-black uppercase tracking-widest opacity-60">Input Modality B</div>
                 <div className="font-bold">Vital Signs (Tabular Trends)</div>
               </div>
             </div>
             <div className="w-1 h-8 bg-slate-200" />
             <div className="p-6 bg-slate-900 text-white rounded-2xl w-full text-center font-bold text-sm shadow-xl">
               Dilated TCN Encoder
               <div className="text-[10px] text-slate-500 mt-1 uppercase font-normal">Temporal Dependency Logic</div>
             </div>
          </div>
        </div>

        {/* Fusion Layer */}
        <div className="flex flex-col items-center w-full">
           <div className="w-1 h-8 bg-slate-200" />
           <div className="p-8 bg-indigo-600 text-white rounded-3xl w-full md:w-2/3 shadow-2xl relative overflow-hidden text-center group">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <ArrowRightLeft className="w-20 h-20" />
              </div>
              <div className="relative z-10">
                <h4 className="text-lg font-black mb-2 flex items-center justify-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400 fill-current" />
                  Symmetric Cross-Attention Fusion
                </h4>
                <p className="text-xs text-indigo-100 max-w-md mx-auto">
                  Synchronizes ECG morphology features with vital sign context via multi-head attention queries.
                </p>
              </div>
           </div>
           <div className="w-1 h-8 bg-slate-200" />
        </div>

        {/* Output Layer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
           <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                 <BarChart3 className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Softmax Projection</div>
                <div className="text-xs text-slate-500 italic font-mono">P(Failure | Signals)</div>
              </div>
           </div>
           <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                 <ShieldCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Temperature Calibration</div>
                <div className="text-xs text-slate-500 italic font-mono">ECE Correction: 0.019</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default BlockArchitecture;
