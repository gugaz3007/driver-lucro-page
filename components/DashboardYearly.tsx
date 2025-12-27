
import React, { useMemo } from 'react';
import { Card } from './ui/Card';
import { Entry, Expense } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

interface Props {
  entries: Entry[];
  expenses: Expense[];
}

export const DashboardYearly: React.FC<Props> = ({ entries, expenses }) => {
  const yearlyData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const months = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];

    return months.map((monthName, index) => {
      const monthEntries = entries.filter(e => {
        const d = new Date(e.date + 'T12:00:00');
        return d.getMonth() === index && d.getFullYear() === currentYear;
      });

      const monthExpenses = expenses.filter(ex => {
        const d = new Date(ex.date + 'T12:00:00');
        return d.getMonth() === index && d.getFullYear() === currentYear && !ex.isPersonal;
      });

      const gross = monthEntries.reduce((acc, curr) => acc + curr.value, 0);
      const cost = monthExpenses.reduce((acc, curr) => acc + curr.value, 0);
      const net = gross - cost;

      return {
        name: monthName,
        faturamento: Number(gross.toFixed(2)),
        lucro: Number(net.toFixed(2))
      };
    });
  }, [entries, expenses]);

  const stats = useMemo(() => {
    const filtered = yearlyData.filter(d => d.faturamento > 0);
    if (filtered.length === 0) return { best: 'N/A', worst: 'N/A' };
    
    const sorted = [...filtered].sort((a, b) => b.faturamento - a.faturamento);
    return {
      best: sorted[0].name,
      worst: sorted[sorted.length - 1].name
    };
  }, [yearlyData]);

  return (
    <div className="space-y-4 md:space-y-6 px-2 md:px-0 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between border-slate-800">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Melhor Mês ({new Date().getFullYear()})</p>
            <p className="text-2xl font-black text-emerald-400">{stats.best}</p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500 font-black">TOP</div>
        </Card>
        <Card className="p-5 flex items-center justify-between border-slate-800">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Mês com Menor Faturamento</p>
            <p className="text-2xl font-black text-rose-400">{stats.worst}</p>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-500 font-black">LOW</div>
        </Card>
      </div>

      <Card title="Evolução Anual: Bruto vs Líquido" className="p-4 md:p-8">
        <div className="h-[300px] md:h-[400px] w-full -ml-4 md:ml-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={yearlyData} 
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(v) => `R$${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v}`}
              />
              <Tooltip 
                cursor={{ fill: '#1e293b', opacity: 0.4 }}
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Legend 
                verticalAlign="top" 
                align="right" 
                wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold' }}
              />
              <Bar 
                name="Faturamento Bruto" 
                dataKey="faturamento" 
                fill="#10b981" 
                radius={[4, 4, 0, 0]} 
                barSize={20}
              />
              <Bar 
                name="Lucro Líquido" 
                dataKey="lucro" 
                fill="#6366f1" 
                radius={[4, 4, 0, 0]} 
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-6 p-4 bg-slate-950 rounded-2xl border border-slate-800">
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Visão Geral Anual</p>
          <div className="flex flex-wrap gap-6">
            <div>
              <span className="text-xs text-slate-400">Total Bruto:</span>
              <p className="text-lg font-black text-white">R$ {yearlyData.reduce((acc, c) => acc + c.faturamento, 0).toLocaleString()}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Total Líquido:</span>
              <p className="text-lg font-black text-indigo-400">R$ {yearlyData.reduce((acc, c) => acc + c.lucro, 0).toLocaleString()}</p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Eficiência Média:</span>
              <p className="text-lg font-black text-emerald-400">
                {(() => {
                  const gross = yearlyData.reduce((acc, c) => acc + c.faturamento, 0);
                  const net = yearlyData.reduce((acc, c) => acc + c.lucro, 0);
                  return gross > 0 ? ((net / gross) * 100).toFixed(1) : 0;
                })()}%
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
