import React, { useState, useMemo } from 'react';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Zap, 
  ShieldCheck, 
  BookOpen, 
  MessageSquare, 
  ChevronRight,
  Filter,
  Calendar,
  ArrowUpRight,
  Info,
  Layers,
  MousePointer2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Mock Data ---
const DATA = {
  '7d': {
    pillars: [
      { id: 'usability', name: 'Usability', score: 76, prev: 74, signal: 'Stable this week', color: '#3B82F6', icon: MousePointer2 },
      { id: 'usefulness', name: 'Usefulness', score: 83, prev: 81, signal: 'Trending up', color: '#10B981', icon: Zap },
      { id: 'consistent', name: 'Consistent', score: 58, prev: 61, signal: 'Rephrase rate high', color: '#F59E0B', icon: ShieldCheck },
      { id: 'supportive', name: 'Supportive', score: 79, prev: 78, signal: 'Holding steady', color: '#8B5CF6', icon: MessageSquare },
      { id: 'learnable', name: 'Learnable', score: 71, prev: 69, signal: 'New user growth', color: '#14B8A6', icon: BookOpen },
    ],
    trend: [
      { name: 'Mon', usability: 72, usefulness: 78, consistent: 60, supportive: 75, learnable: 65 },
      { name: 'Tue', usability: 74, usefulness: 80, consistent: 58, supportive: 77, learnable: 67 },
      { name: 'Wed', usability: 75, usefulness: 82, consistent: 59, supportive: 78, learnable: 68 },
      { name: 'Thu', usability: 76, usefulness: 83, consistent: 58, supportive: 79, learnable: 71 },
      { name: 'Fri', usability: 76, usefulness: 81, consistent: 57, supportive: 78, learnable: 70 },
      { name: 'Sat', usability: 75, usefulness: 80, consistent: 58, supportive: 77, learnable: 69 },
      { name: 'Sun', usability: 76, usefulness: 83, consistent: 58, supportive: 79, learnable: 71 },
    ],
    signals: [
      { name: 'High rephrase rate in chat', pillar: 'Consistent', count: 11, impact: 'High', color: '#EF4444' },
      { name: 'Copy-paste after accept', pillar: 'Usefulness', count: 8, impact: 'Medium', color: '#F97316' },
      { name: 'New user — no Copilot use', pillar: 'Learnable', count: 5, impact: 'Low', color: '#F59E0B' },
      { name: 'Low accept rate', pillar: 'Usability', count: 4, impact: 'Medium', color: '#84CC16' },
    ],
    personas: [
      { name: 'Builder', scores: [76, 67, 56, 79, 64], color: '#3B82F6' },
      { name: 'Crusader', scores: [81, 84, 64, 78, 72], color: '#8B5CF6' },
      { name: 'Auto Ace', scores: [72, 92, 58, 74, 80], color: '#10B981' },
    ]
  },
  '30d': {
    pillars: [
      { id: 'usability', name: 'Usability', score: 75, prev: 72, signal: 'Improving', color: '#3B82F6', icon: MousePointer2 },
      { id: 'usefulness', name: 'Usefulness', score: 82, prev: 80, signal: 'Edit dist improving', color: '#10B981', icon: Zap },
      { id: 'consistent', name: 'Consistent', score: 62, prev: 65, signal: 'Rephrasing high', color: '#F59E0B', icon: ShieldCheck },
      { id: 'supportive', name: 'Supportive', score: 78, prev: 76, signal: 'Slight improvement', color: '#8B5CF6', icon: MessageSquare },
      { id: 'learnable', name: 'Learnable', score: 70, prev: 61, signal: 'Strong adoption', color: '#14B8A6', icon: BookOpen },
    ],
    trend: [
      { name: 'W1', usability: 70, usefulness: 75, consistent: 65, supportive: 74, learnable: 60 },
      { name: 'W2', usability: 72, usefulness: 78, consistent: 64, supportive: 76, learnable: 63 },
      { name: 'W3', usability: 74, usefulness: 80, consistent: 63, supportive: 77, learnable: 67 },
      { name: 'W4', usability: 75, usefulness: 82, consistent: 62, supportive: 78, learnable: 70 },
    ],
    signals: [
      { name: 'High rephrase rate in chat', pillar: 'Consistent', count: 24, impact: 'High', color: '#EF4444' },
      { name: 'Low accept rate — code gen', pillar: 'Usability', count: 16, impact: 'High', color: '#F97316' },
      { name: 'Copilot not used >30 min', pillar: 'Learnable', count: 10, impact: 'Medium', color: '#F59E0B' },
      { name: 'Copy-paste after accept', pillar: 'Usefulness', count: 8, impact: 'Medium', color: '#84CC16' },
    ],
    personas: [
      { name: 'Builder', scores: [75, 66, 60, 79, 63], color: '#3B82F6' },
      { name: 'Crusader', scores: [80, 83, 66, 77, 71], color: '#8B5CF6' },
      { name: 'Auto Ace', scores: [72, 91, 59, 73, 79], color: '#10B981' },
    ]
  }
};

// --- Components ---

const StatCard = ({ pillar, isActive, onClick }: { pillar: any, isActive: boolean, onClick: () => void, key?: React.Key }) => {
  const delta = pillar.score - pillar.prev;
  const isUp = delta >= 0;
  const Icon = pillar.icon;

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "glass-card glass-card-hover p-5 text-left relative overflow-hidden group transition-all",
        isActive && "ring-2 ring-offset-2 ring-offset-[#08090A] ring-white/20 bg-white/[0.08]"
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2 rounded-xl bg-opacity-10", isActive ? "bg-white" : "")} style={{ backgroundColor: `${pillar.color}20`, color: pillar.color }}>
          <Icon size={20} />
        </div>
        <div className={cn("flex items-center gap-1 text-xs font-medium", isUp ? "text-emerald-400" : "text-rose-400")}>
          {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {Math.abs(delta)}
        </div>
      </div>
      
      <div className="space-y-1">
        <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider">{pillar.name}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white font-mono">{pillar.score}</span>
          <span className="text-slate-500 text-sm font-medium">/100</span>
        </div>
        <p className="text-[10px] text-slate-500 font-medium truncate">{pillar.signal}</p>
      </div>

      {/* Subtle background glow */}
      <div 
        className="absolute -right-4 -bottom-4 w-24 h-24 blur-3xl opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ backgroundColor: pillar.color }}
      />
    </motion.button>
  );
};

const SignalItem = ({ signal }: { signal: any, key?: React.Key }) => (
  <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/[0.03] transition-colors group">
    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: signal.color }} />
    <div className="flex-1 min-w-0">
      <h4 className="text-sm text-slate-200 font-medium truncate group-hover:text-white transition-colors">{signal.name}</h4>
      <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{signal.pillar}</p>
    </div>
    <div className="flex items-center gap-3">
      <div className={cn(
        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
        signal.impact === 'High' ? "bg-rose-500/10 text-rose-400" : 
        signal.impact === 'Medium' ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"
      )}>
        {signal.impact}
      </div>
      <div className="text-sm font-bold text-slate-300 font-mono">{signal.count}</div>
    </div>
  </div>
);

const PersonaRow = ({ persona }: { persona: any, key?: React.Key }) => (
  <div className="flex items-center gap-4 group">
    <div className="w-24 shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: persona.color }} />
        <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">{persona.name}</span>
      </div>
    </div>
    <div className="flex-1 grid grid-cols-5 gap-2">
      {persona.scores.map((score: number, i: number) => (
        <div key={i} className="h-8 bg-white/[0.02] rounded-md overflow-hidden relative group/bar">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            className="absolute inset-y-0 left-0 opacity-40"
            style={{ backgroundColor: persona.color }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover/bar:text-white transition-colors">
            {score}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  const [period, setPeriod] = useState<'7d' | '30d'>('7d');
  const [activePillar, setActivePillar] = useState<string | null>(null);
  
  const currentData = DATA[period];
  const activePillarData = useMemo(() => 
    currentData.pillars.find(p => p.id === activePillar) || currentData.pillars[0],
    [currentData, activePillar]
  );

  return (
    <div className="min-h-screen p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Activity size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">DX Signal Dashboard</h1>
          </div>
          <p className="text-slate-500 text-sm font-medium max-w-md">
            Developer Experience monitoring for the Copilot Program. 
            <span className="text-emerald-500/80 ml-2 inline-flex items-center gap-1">
              <ShieldCheck size={14} /> Anonymous & Secure
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
          {(['7d', '30d'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                "px-6 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all",
                period === p ? "bg-white text-black shadow-lg" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {p === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {currentData.pillars.map((pillar) => (
          <StatCard 
            key={pillar.id} 
            pillar={pillar} 
            isActive={activePillar === pillar.id}
            onClick={() => setActivePillar(pillar.id)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chart Section */}
        <div className="lg:col-span-8 glass-card p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {activePillarData.name} Trend
                <span className="text-xs font-medium text-slate-500 bg-white/[0.05] px-2 py-0.5 rounded-full">
                  Signal Strength: High
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">Historical performance across the selected period</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: activePillarData.color }} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{activePillarData.name}</span>
              </div>
            </div>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentData.trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPillar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activePillarData.color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={activePillarData.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  domain={[0, 100]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ fontSize: '10px', color: '#64748b', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={activePillarData.id} 
                  stroke={activePillarData.color} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPillar)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signals Section */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Top Signals</h2>
            <button className="p-2 hover:bg-white/[0.05] rounded-xl transition-colors text-slate-500">
              <Filter size={18} />
            </button>
          </div>
          
          <div className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
            {currentData.signals.map((signal, i) => (
              <SignalItem key={i} signal={signal} />
            ))}
          </div>

          <button className="w-full py-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] rounded-xl text-xs font-bold text-slate-300 transition-all flex items-center justify-center gap-2 group">
            View All Signals
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Persona Breakdown */}
        <div className="lg:col-span-7 glass-card p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white">Persona Breakdown</h2>
              <p className="text-xs text-slate-500 font-medium">Pillar scores segmented by developer cohorts</p>
            </div>
            <div className="flex gap-4">
              {['USE', 'VAL', 'CON', 'SUP', 'LRN'].map((label) => (
                <div key={label} className="text-[9px] font-bold text-slate-600 tracking-widest">{label}</div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {currentData.personas.map((persona, i) => (
              <PersonaRow key={i} persona={persona} />
            ))}
          </div>
        </div>

        {/* Quick Insights */}
        <div className="lg:col-span-5 glass-card p-6 space-y-6">
          <h2 className="text-lg font-bold text-white">Quick Insights</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <TrendingUp size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Top Growth</span>
              </div>
              <div className="text-xl font-bold text-white">Learnable</div>
              <p className="text-[10px] text-slate-500 leading-relaxed">Adoption rate increased by 18% among new joiners this period.</p>
            </div>

            <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 space-y-2">
              <div className="flex items-center gap-2 text-rose-400">
                <TrendingDown size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Attention</span>
              </div>
              <div className="text-xl font-bold text-white">Consistent</div>
              <p className="text-[10px] text-slate-500 leading-relaxed">High rephrase rate detected in chat sessions for legacy repos.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
              <Info size={18} />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">Recommendation</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Consider updating the Copilot context configuration for the <span className="text-blue-400 font-mono">/src/legacy</span> directory to reduce rephrase frequency.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="pt-8 border-t border-white/[0.05] flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>GDPR Compliant</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>SOC2 Type II</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <span>© 2024 DX Signal Platform</span>
          <span className="text-slate-800">|</span>
          <div className="flex items-center gap-2 hover:text-slate-400 cursor-pointer transition-colors">
            <Layers size={12} />
            <span>System Status: Healthy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
