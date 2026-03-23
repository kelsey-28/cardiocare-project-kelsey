
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area 
} from 'recharts';

interface SignalChartProps {
  data: any[];
  type: 'ecg' | 'vitals';
  title: string;
}

const SignalChart: React.FC<SignalChartProps> = ({ data, type, title }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <h3 className="text-[11px] font-black text-slate-400 mb-6 uppercase tracking-widest flex items-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full ${type === 'ecg' ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`} />
        {title}
      </h3>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'ecg' ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" hide />
              <YAxis domain={['auto', 'auto']} hide />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
              />
              <Line 
                type="monotone" 
                dataKey="ecg" 
                stroke="#ef4444" 
                strokeWidth={2.5} 
                dot={false} 
                isAnimationActive={true}
                animationDuration={500}
              />
            </LineChart>
          ) : (
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" hide />
              <YAxis hide />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="hr" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorHr)" 
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="spo2" 
                stroke="#10b981" 
                fill="#10b981" 
                fillOpacity={0.05} 
                strokeWidth={2}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SignalChart;
