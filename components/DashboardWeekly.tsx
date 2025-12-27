
import React, { useMemo } from 'react';
import { Card } from './ui/Card';
import { Entry, Expense, Goals } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  entries: Entry[];
  expenses: Expense[];
  goals: Goals;
}

export const DashboardWeekly: React.FC<Props> = ({ entries, expenses, goals }) => {
  const weeklyData = useMemo(() => {
    const last7Days = entries.slice(-7);
    const totalRev = last7Days.reduce((acc, curr) => acc + curr.value, 0);
    const totalExp = expenses.slice(-7).reduce((acc, curr) => acc + curr.value, 0);
    
    const byApp = last7Days.reduce((acc: any, curr) => {
      acc[curr.source] = (acc[curr.source] || 0) + curr.value;
      return acc;
    }, {});

    const chartData = Object.keys(byApp).map(name => ({ name, value: byApp[name] }));
    const progress = (totalRev / goals.weekly) * 100;

    return {
      totalRev,
      totalExp,
      profit: totalRev - totalExp,
      chartData,
      progress: Math.min(progress, 100)
    };
  }, [entries, expenses, goals.weekly]);

  const COLORS = ['#06b6d4', '#f59e0b', '#10b981', '#6366f1', '#ec4899'];

  return (
    <div className="space-y-4 md:space-y-6 pb-4 px-2 md:px-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <Card title="Faturamento Semanal" className="p-4 md:p-5">
          <p className="text-xl md:text-2xl font-black text-emerald-400">R$ {weeklyData.totalRev.toLocaleString()}</p>
          <div className="mt-1 text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-tight">Média de R$ {(weeklyData.totalRev/7).toFixed(0)}/dia</div>
        </Card>
        <Card title="Despesas Semanais" className="p-4 md:p-5">
          <p className="text-xl md:text-2xl font-black text-rose-400">R$ {weeklyData.totalExp.toLocaleString()}</p>
          <div className="mt-1 text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-tight">{((weeklyData.totalExp/weeklyData.totalRev)*100 || 0).toFixed(0)}% do faturamento</div>
        </Card>
        <Card title="Meta Semanal" className="sm:col-span-2 lg:col-span-1 p-4 md:p-5">
          <div className="flex justify-between items-end mb-2 md:mb-3">
            <span className="text-[9px] md:text-[10px] font-black text-indigo-400 uppercase tracking-widest">{weeklyData.progress.toFixed(0)}% atingido</span>
            <span className="text-[10px] font-bold text-slate-500">Alvo: R$ {goals.weekly}</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 md:h-4 overflow-hidden shadow-inner">
            <div 
              className="bg-gradient-to-r from-indigo-600 to-violet-500 h-full rounded-full transition-all duration-1000 ease-out shadow-lg" 
              style={{ width: `${weeklyData.progress}%` }}
            ></div>
          </div>
        </Card>
      </div>

      <Card title="Faturamento por Aplicativo (Semana)" className="p-4 md:p-5">
        <div className="h-[200px] md:h-[300px] w-full -ml-6 md:ml-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
              <Tooltip 
                cursor={{ fill: '#1e293b', opacity: 0.4 }}
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                itemStyle={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '10px' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={30}>
                {weeklyData.chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
