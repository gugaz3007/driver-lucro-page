
import React, { useMemo } from 'react';
import { Card } from './ui/Card';
import { Entry, Expense } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Target, TrendingUp, DollarSign, Clock, Map, Navigation } from 'lucide-react';

interface Props {
  entries: Entry[];
  expenses: Expense[];
}

export const DashboardDaily: React.FC<Props> = ({ entries, expenses }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const dailyData = useMemo(() => {
    const dayEntries = entries.filter(e => e.date === today);
    const dayExpenses = expenses.filter(e => e.date === today && !e.isPersonal);
    
    const revenue = dayEntries.reduce((acc, curr) => acc + curr.value, 0);
    const cost = dayExpenses.reduce((acc, curr) => acc + curr.value, 0);
    const hours = dayEntries.reduce((acc, curr) => acc + curr.hours, 0);
    const km = dayEntries.reduce((acc, curr) => acc + curr.km, 0);
    const rides = dayEntries.reduce((acc, curr) => acc + curr.rides, 0);
    
    return {
      revenue,
      cost,
      profit: revenue - cost,
      hours,
      km,
      rides,
      avgPerHour: hours > 0 ? revenue / hours : 0,
      avgPerKm: km > 0 ? revenue / km : 0,
      avgPerRide: rides > 0 ? revenue / rides : 0,
      expenseChart: dayExpenses.map(e => ({ name: e.category, value: e.value }))
    };
  }, [entries, expenses, today]);

  const COLORS = ['#10b981', '#f43f5e', '#6366f1', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-4 md:space-y-6 px-2 md:px-0">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <Card className="border-l-4 border-l-emerald-500 p-4 md:p-5">
          <div className="flex justify-between items-start mb-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Faturamento</span>
            <DollarSign size={14} className="text-emerald-500/50" />
          </div>
          <p className="text-xl md:text-3xl font-black text-emerald-400">R$ {dailyData.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </Card>
        <Card className="border-l-4 border-l-rose-500 p-4 md:p-5">
          <div className="flex justify-between items-start mb-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Despesas</span>
            <TrendingUp size={14} className="text-rose-500/50 rotate-180" />
          </div>
          <p className="text-xl md:text-3xl font-black text-rose-400">R$ {dailyData.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </Card>
        <Card className="border-l-4 border-l-indigo-500 p-4 md:p-5">
          <div className="flex justify-between items-start mb-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Saldo Líquido</span>
            <TrendingUp size={14} className="text-indigo-500/50" />
          </div>
          <p className="text-xl md:text-3xl font-black text-indigo-400">R$ {dailyData.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-4">
        {[
          { label: 'Horas', val: dailyData.hours, unit: 'h', icon: <Clock size={12}/> },
          { label: 'KM Rodados', val: dailyData.km, unit: 'km', icon: <Map size={12}/> },
          { label: 'Viagens', val: dailyData.rides, unit: '', icon: <Navigation size={12}/> },
          { label: 'Ganho/Hora', val: `R$${dailyData.avgPerHour.toFixed(0)}`, unit: '', icon: <DollarSign size={12}/> },
          { label: 'Ganho/KM', val: `R$${dailyData.avgPerKm.toFixed(2)}`, unit: '', icon: <Map size={12}/> },
          { label: 'Ganho/Viagem', val: `R$${dailyData.avgPerRide.toFixed(0)}`, unit: '', icon: <Navigation size={12}/> },
        ].map((item, idx) => (
          <Card key={idx} className="flex flex-col items-center justify-center text-center py-3 px-1 md:py-4 md:px-2">
            <div className="text-slate-500 mb-0.5">{item.icon}</div>
            <span className="text-[9px] text-slate-500 uppercase font-bold tracking-tight mb-0.5 leading-none">{item.label}</span>
            <span className="text-xs md:text-lg font-black text-slate-200">{item.val}{item.unit}</span>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card title="Distribuição de Despesas (Hoje)" className="p-4 md:p-5">
          <div className="h-[180px] md:h-[250px] w-full">
            {dailyData.expenseChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dailyData.expenseChart}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {dailyData.expenseChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                    itemStyle={{ color: '#f8fafc', fontSize: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 text-[10px] italic">
                Nenhuma despesa registrada hoje
              </div>
            )}
          </div>
        </Card>
        <Card className="p-5 md:p-8 bg-indigo-600/5 border-indigo-500/20">
          <div className="flex flex-col h-full justify-center">
            <div className="flex items-center space-x-3 mb-3 md:mb-4">
              <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400">
                <Target size={20} />
              </div>
              <h4 className="font-black text-indigo-100 uppercase tracking-widest text-[10px] md:text-xs">Estratégia do Dia</h4>
            </div>
            <p className="text-xs md:text-base text-slate-300 leading-relaxed font-medium">
              {dailyData.profit > 0 
                ? "Seu saldo hoje está positivo! Excelente performance. Lembre-se de separar 15% para a reserva de manutenção preventiva." 
                : "Ainda não atingiu o ponto de equilíbrio hoje. Mantenha o foco nos horários de pico para cobrir seus custos fixos."}
            </p>
            <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-indigo-500/10">
               <button className="text-[9px] md:text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors">Ver análise completa IA →</button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
