
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronRight, 
  Plus, 
  Menu,
  X,
  Bell,
  Trash2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PlusCircle,
  Target,
  Trophy,
  Flag,
  ArrowRightCircle,
  Wallet,
  Calendar
} from 'lucide-react';
import { NAV_ITEMS, APP_SOURCES, EXPENSE_CATEGORIES } from './constants';
import { Entry, Expense, PersonalExpense, Profile, Goals } from './types';
import { DashboardDaily } from './components/DashboardDaily';
import { DashboardWeekly } from './components/DashboardWeekly';
import { DashboardYearly } from './components/DashboardYearly';
import { AIAssistant } from './components/AIAssistant';
import { Card } from './components/ui/Card';
import { Login } from './components/Login';
import { AddDataModal } from './components/AddDataModal';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalInitialTab, setModalInitialTab] = useState<'entry' | 'expense' | 'personal'>('entry');

  // Estados com Persistência
  const [entries, setEntries] = useState<Entry[]>(() => JSON.parse(localStorage.getItem('entries') || '[]'));
  const [expenses, setExpenses] = useState<Expense[]>(() => JSON.parse(localStorage.getItem('expenses') || '[]'));
  const [personalExpenses, setPersonalExpenses] = useState<PersonalExpense[]>(() => JSON.parse(localStorage.getItem('personalExpenses') || '[]'));
  const [goals, setGoals] = useState<Goals>(() => JSON.parse(localStorage.getItem('goals') || JSON.stringify({ 
    daily: 300, 
    weekly: 1800, 
    monthly: 7500, 
    yearly: 90000,
    monthlyNetProfit: 4500 
  })));

  const [profile] = useState<Profile>({
    name: "João Motorista",
    city: "São Paulo",
    carType: "Sedan Confort",
    fuelType: "GNV/Gasolina",
    fuelPrice: 4.89,
    avgKmPerDay: 200,
    avgEarningsPerRide: 14.50
  });

  const FIXED_HOUSE_CATEGORIES = ['Aluguel', 'Energia', 'Água', 'Alimentação', 'Internet/Celular', 'Outros'];

  // Persistência
  useEffect(() => {
    localStorage.setItem('entries', JSON.stringify(entries));
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('personalExpenses', JSON.stringify(personalExpenses));
    localStorage.setItem('goals', JSON.stringify(goals));
    localStorage.setItem('isLoggedIn', isLoggedIn.toString());
  }, [entries, expenses, personalExpenses, goals, isLoggedIn]);

  // --- CÁLCULOS EM TEMPO REAL ---
  
  const totalMonthlyFixed = useMemo(() => personalExpenses.reduce((acc, curr) => acc + curr.value, 0), [personalExpenses]);
  const dailyTargetToPayAll = useMemo(() => (totalMonthlyFixed / 24).toFixed(2), [totalMonthlyFixed]);

  const currentMonthEntries = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return entries.filter(e => {
      const d = new Date(e.date + 'T12:00:00'); 
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }, [entries]);

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return expenses.filter(ex => {
      const d = new Date(ex.date + 'T12:00:00');
      return d.getMonth() === month && d.getFullYear() === year && !ex.isPersonal;
    });
  }, [expenses]);

  const monthlyGrossReal = useMemo(() => currentMonthEntries.reduce((acc, curr) => acc + curr.value, 0), [currentMonthEntries]);
  const monthlyExpReal = useMemo(() => currentMonthExpenses.reduce((acc, curr) => acc + curr.value, 0), [currentMonthExpenses]);
  const monthlyNetReal = useMemo(() => monthlyGrossReal - monthlyExpReal, [monthlyGrossReal, monthlyExpReal]);

  const totalGrossRequiredForNetGoal = useMemo(() => goals.monthlyNetProfit + monthlyExpReal, [goals.monthlyNetProfit, monthlyExpReal]);
  const remainingGrossForNetGoal = useMemo(() => Math.max(0, totalGrossRequiredForNetGoal - monthlyGrossReal), [totalGrossRequiredForNetGoal, monthlyGrossReal]);

  // --- HANDLERS ---

  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
  };

  const openModal = (tab: 'entry' | 'expense' | 'personal') => {
    setModalInitialTab(tab);
    setIsAddModalOpen(true);
  };

  const addEntry = (entry: Entry) => setEntries([entry, ...entries]);
  const addExpense = (expense: Expense) => setExpenses([expense, ...expenses]);
  const addPersonalExpense = (pExp: PersonalExpense) => setPersonalExpenses([pExp, ...personalExpenses]);
  
  const removeEntry = (id: string) => setEntries(entries.filter(e => e.id !== id));
  const removeExpense = (id: string) => setExpenses(expenses.filter(e => e.id !== id));
  const removePersonalExpense = (id: string) => setPersonalExpenses(personalExpenses.filter(p => p.id !== id));

  if (!isLoggedIn) return <Login onLogin={handleLogin} />;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-10">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="px-2 md:px-0">
                <h1 className="text-xl md:text-2xl font-bold text-slate-100">Cockpit, {profile.name} 👋</h1>
                <p className="text-slate-400 text-xs md:text-sm">Seu faturamento e gastos reais atualizados.</p>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 mx-2 md:mx-0 flex items-center justify-between md:justify-start md:space-x-3">
                <span className="text-[10px] md:text-xs text-emerald-500 font-bold uppercase tracking-tighter">Custo de Vida/Dia</span>
                <span className="text-base md:text-lg font-bold text-emerald-400">R$ {dailyTargetToPayAll}</span>
              </div>
            </header>

            {/* DESTAQUE DO MÊS REAL - PROMINENTE */}
            <div className="px-2 md:px-0">
               <div className="bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-indigo-500/30 rounded-[2rem] p-6 md:p-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
                    <Wallet size={120} />
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                    <div className="text-center md:text-left space-y-1">
                       <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Resultado Real do Mês</span>
                       <h2 className="text-3xl md:text-5xl font-black text-white">Lucro Líquido</h2>
                       <p className="text-slate-400 text-xs md:text-sm font-medium italic">Faturamento bruto menos despesas operacionais</p>
                    </div>

                    <div className="flex flex-col items-center md:items-end">
                       <div className={`text-4xl md:text-6xl font-black transition-all ${monthlyNetReal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          R$ {monthlyNetReal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                       </div>
                       <div className="flex items-center space-x-4 mt-4">
                          <div className="text-center">
                             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Ganhos</p>
                             <p className="text-sm md:text-base font-black text-slate-200">R$ {monthlyGrossReal.toFixed(0)}</p>
                          </div>
                          <div className="w-px h-8 bg-slate-800" />
                          <div className="text-center">
                             <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Gastos</p>
                             <p className="text-sm md:text-base font-black text-rose-500">R$ {monthlyExpReal.toFixed(0)}</p>
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-4">
                     <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Atualizado agora</span>
                     </div>
                     <div className="flex items-center space-x-2 bg-indigo-500/10 px-4 py-2 rounded-full border border-indigo-500/20">
                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Meta de Sobra:</span>
                        <span className="text-xs font-black text-white">R$ {goals.monthlyNetProfit.toFixed(0)}</span>
                     </div>
                  </div>
               </div>
            </div>

            <DashboardDaily entries={entries} expenses={expenses} />
            <DashboardWeekly entries={entries} expenses={expenses} goals={goals} />
            
            <div className="px-2 md:px-0">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                {/* Fixed the missing Calendar icon by adding it to lucide-react imports */}
                <Calendar className="text-indigo-500" /> Visão Geral do Ano
              </h3>
              <DashboardYearly entries={entries} expenses={expenses} />
            </div>
          </div>
        );

      case 'expenses':
        return (
          <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-10 px-2 md:px-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl md:text-2xl font-bold">Histórico de Fluxo</h2>
              <div className="flex w-full sm:w-auto space-x-2">
                 <button onClick={() => openModal('entry')} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 px-3 py-2.5 rounded-xl text-[10px] md:text-xs font-bold transition-all shadow-lg shadow-emerald-600/20">
                    <Plus size={16}/> <span>ENTRADA</span>
                 </button>
                 <button onClick={() => openModal('expense')} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-rose-600 hover:bg-rose-500 px-3 py-2.5 rounded-xl text-[10px] md:text-xs font-bold transition-all shadow-lg shadow-rose-600/20">
                    <Plus size={16}/> <span>SAÍDA</span>
                 </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card title="Últimos Ganhos">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs md:text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500">
                        <th className="pb-3 pr-4">Data</th>
                        <th className="pb-3 pr-4">App</th>
                        <th className="pb-3 text-right">Valor</th>
                        <th className="pb-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {entries.length > 0 ? entries.slice(0, 10).map(e => (
                        <tr key={e.id} className="group">
                          <td className="py-4 text-slate-300 pr-4 whitespace-nowrap">{e.date}</td>
                          <td className="py-4 pr-4"><span className="px-2 py-0.5 bg-slate-800 rounded-md text-[10px] font-medium whitespace-nowrap">{e.source}</span></td>
                          <td className="py-4 text-right font-bold text-emerald-400 whitespace-nowrap">R$ {e.value.toFixed(2)}</td>
                          <td className="py-4 text-right">
                            <button onClick={() => removeEntry(e.id)} className="p-2 text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16}/></button>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan={4} className="py-8 text-center text-slate-600">Nenhum ganho registrado</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card title="Últimas Despesas (Carro)">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs md:text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500">
                        <th className="pb-3 pr-4">Data</th>
                        <th className="pb-3 pr-4">Categoria</th>
                        <th className="pb-3 text-right">Valor</th>
                        <th className="pb-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {expenses.filter(ex => !ex.isPersonal).length > 0 ? expenses.filter(ex => !ex.isPersonal).slice(0, 10).map(ex => (
                        <tr key={ex.id}>
                          <td className="py-4 text-slate-300 pr-4 whitespace-nowrap">{ex.date}</td>
                          <td className="py-4 pr-4 text-slate-400 whitespace-nowrap">{ex.category}</td>
                          <td className="py-4 text-right font-bold text-rose-400 whitespace-nowrap">R$ {ex.value.toFixed(2)}</td>
                          <td className="py-4 text-right">
                            <button onClick={() => removeExpense(ex.id)} className="p-2 text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16}/></button>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan={4} className="py-8 text-center text-slate-600">Nenhuma despesa registrada</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        );

      case 'goals':
        return (
          <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right duration-300 pb-10 px-2 md:px-0">
             <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-white">Centro de Metas 🎯</h2>
                  <p className="text-slate-400 text-sm">Controle real entre o que entra e o que sobra.</p>
                </div>
                <div className="bg-indigo-600/10 border border-indigo-500/20 px-4 py-2 rounded-2xl flex items-center space-x-3">
                   <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                   <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Cálculos em Tempo Real</span>
                </div>
             </header>

             {/* Painel de Lucro Líquido (Realidade Financeira) */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-8 md:p-10 border-indigo-500/30 bg-gradient-to-br from-slate-900 to-indigo-950/20 relative overflow-hidden">
                   <div className="absolute -right-4 -bottom-4 opacity-5 pointer-events-none rotate-12">
                      <Trophy size={200} />
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                      <div>
                        <h3 className="text-lg font-black text-white mb-4 uppercase tracking-tighter flex items-center gap-2">
                          <DollarSign className="text-indigo-400" size={18} /> Sua Meta Líquida
                        </h3>
                        <div className="relative group">
                          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-600 group-focus-within:text-indigo-400">R$</span>
                          <input 
                            type="number"
                            className="w-full bg-slate-950 border-2 border-slate-800 rounded-3xl py-6 pl-16 text-3xl font-black text-white outline-none focus:border-indigo-500 transition-all shadow-2xl"
                            value={goals.monthlyNetProfit}
                            onChange={(e) => setGoals({ ...goals, monthlyNetProfit: parseFloat(e.target.value) || 0 })}
                          />
                        </div>
                        <p className="mt-4 text-xs text-slate-500 font-medium leading-relaxed">
                          Este é o valor que você quer que "sobre" no fim do mês após pagar combustível, manutenção e demais custos do carro.
                        </p>
                      </div>

                      <div className="flex flex-col justify-center space-y-6">
                        <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-3xl">
                           <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-black text-slate-500 uppercase">Lucro Real Acumulado</span>
                              <span className={`text-xl font-black ${monthlyNetReal >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                R$ {monthlyNetReal.toFixed(2)}
                              </span>
                           </div>
                           <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden mb-2">
                              <div 
                                className={`h-full transition-all duration-1000 ${monthlyNetReal >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                                style={{ width: `${Math.min((monthlyNetReal / goals.monthlyNetProfit) * 100, 100)}%` }} 
                              />
                           </div>
                           <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                             {((monthlyNetReal / goals.monthlyNetProfit) * 100).toFixed(0)}% atingido
                           </span>
                        </div>
                        
                        <div className="p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl">
                           <span className="text-[10px] font-black text-indigo-400 uppercase block mb-1">Faturamento Bruto Restante</span>
                           <span className="text-2xl font-black text-white">R$ {remainingGrossForNetGoal.toFixed(2)}</span>
                           <p className="text-[10px] text-indigo-300/60 mt-1 font-medium italic">
                             *Para atingir os R$ {goals.monthlyNetProfit.toFixed(0)} líquidos hoje.
                           </p>
                        </div>
                      </div>
                   </div>
                </Card>

                <Card className="p-8 flex flex-col justify-between border-slate-800 bg-slate-900/40">
                   <div>
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Equilíbrio Mensal Real</h3>
                      <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500"><TrendingUp size={18}/></div>
                               <span className="text-sm font-bold text-slate-300">Ganhos</span>
                            </div>
                            <span className="text-lg font-black text-emerald-400">R$ {monthlyGrossReal.toFixed(2)}</span>
                         </div>
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500"><TrendingDown size={18}/></div>
                               <span className="text-sm font-bold text-slate-300">Gastos</span>
                            </div>
                            <span className="text-lg font-black text-rose-400">- R$ {monthlyExpReal.toFixed(2)}</span>
                         </div>
                      </div>
                   </div>

                   <div className="pt-8 border-t border-slate-800">
                      <div className="flex items-center justify-between mb-4">
                         <span className="text-xs font-black text-slate-500 uppercase">Eficiência Líquida</span>
                         <span className="text-xs font-black text-white">{monthlyGrossReal > 0 ? ((monthlyNetReal / monthlyGrossReal) * 100).toFixed(1) : 0}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-500" style={{ width: `${monthlyGrossReal > 0 ? (monthlyNetReal / monthlyGrossReal) * 100 : 0}%` }} />
                      </div>
                   </div>
                </Card>
             </div>

             {/* Grade de Metas Brutas */}
             <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-2">Metas de Faturamento Bruto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { id: 'daily', label: 'Diária', icon: <Target className="text-emerald-500"/>, current: (monthlyGrossReal / 24) },
                    { id: 'weekly', label: 'Semanal', icon: <Flag className="text-indigo-500"/>, current: (monthlyGrossReal / 4) },
                    { id: 'monthly', label: 'Mensal', icon: <Trophy className="text-violet-500"/>, current: monthlyGrossReal },
                    { id: 'yearly', label: 'Anual', icon: <ArrowRightCircle className="text-amber-500"/>, current: monthlyGrossReal * 12 },
                  ].map((m) => (
                    <Card key={m.id} className="p-5 border-slate-800 group hover:border-indigo-500/30 transition-all">
                       <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                             {m.icon}
                             <span className="text-[10px] font-black uppercase text-slate-500">{m.label}</span>
                          </div>
                          <span className="text-[10px] font-black text-slate-700">EDITAR</span>
                       </div>
                       <div className="relative mb-4">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600">R$</span>
                          <input 
                            type="number"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 text-lg font-black text-white outline-none focus:border-indigo-500 transition-all"
                            value={goals[m.id as keyof Goals]}
                            onChange={(e) => setGoals({ ...goals, [m.id]: parseFloat(e.target.value) || 0 })}
                          />
                       </div>
                       <div className="space-y-2">
                          <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                             <span>Real</span>
                             <span>{Math.min(100, (m.current / goals[m.id as keyof Goals]) * 100).toFixed(0)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                             <div 
                                className="h-full bg-indigo-500 rounded-full" 
                                style={{ width: `${Math.min(100, (m.current / goals[m.id as keyof Goals]) * 100)}%` }} 
                             />
                          </div>
                       </div>
                    </Card>
                  ))}
                </div>
             </div>

             {/* Dica do Especialista Baseada no Lucro Líquido */}
             <div className="bg-gradient-to-r from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                   <Target size={120} />
                </div>
                <div className="relative z-10">
                   <p className="text-[10px] font-black opacity-80 mb-3 uppercase tracking-widest">Estratégia para Bater o Lucro de R$ {goals.monthlyNetProfit.toFixed(0)}</p>
                   <h4 className="text-2xl md:text-3xl font-black mb-4">
                      Você precisa fazer <span className="text-emerald-300">R$ {((goals.monthlyNetProfit + monthlyExpReal) / 24).toFixed(2)}</span> por dia para pagar tudo e sobrar o que você quer.
                   </h4>
                   <p className="text-xs md:text-sm font-medium opacity-70 max-w-2xl">
                      Este cálculo considera seus gastos reais deste mês (R$ {monthlyExpReal.toFixed(2)}) e sua meta líquida desejada. Conforme você adiciona novos gastos com combustível ou manutenção, este alvo diário se ajusta automaticamente.
                   </p>
                </div>
             </div>
          </div>
        );

      case 'chat':
        return <div className="h-full flex flex-col"><AIAssistant userData={{ profile, entries, expenses, personalExpenses, goals }} /></div>;

      case 'home':
        return (
          <div className="space-y-6 animate-in slide-in-from-right duration-300 pb-10 px-2 md:px-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl md:text-2xl font-bold text-white">Custo de Vida (Casa)</h2>
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <div className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs md:text-sm text-slate-400 font-bold text-center">
                  Total Casa: <span className="text-rose-500">R$ {totalMonthlyFixed.toFixed(2)}</span>
                </div>
                <button 
                  onClick={() => openModal('personal')}
                  className="bg-violet-600 hover:bg-violet-500 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all shadow-lg shadow-violet-600/20"
                >
                  <Plus size={18} className="inline mr-1" /> ADICIONAR
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {FIXED_HOUSE_CATEGORIES.map(name => {
                const currentVal = personalExpenses.find(p => p.name === name)?.value || '';
                return (
                  <Card key={name} className="flex flex-col border-slate-800/50 hover:border-slate-700 transition-colors p-5">
                    <label className="text-[10px] font-extrabold text-slate-500 mb-2 uppercase tracking-[0.15em] text-center">{name}</label>
                    <input 
                      type="number" 
                      placeholder="0,00"
                      defaultValue={currentVal}
                      className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-white text-xl md:text-2xl font-black outline-none focus:ring-2 focus:ring-violet-500/50 transition-all text-center placeholder:text-slate-900 w-full"
                      onBlur={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setPersonalExpenses(prev => {
                          const filtered = prev.filter(p => p.name !== name);
                          return [...filtered, { id: name, name, value: val }];
                        });
                      }}
                    />
                  </Card>
                );
              })}

              {personalExpenses.filter(p => !FIXED_HOUSE_CATEGORIES.includes(p.name)).map(p => (
                <Card key={p.id} className="flex flex-col border-violet-500/20 bg-violet-500/5 animate-in zoom-in-95 duration-200 relative group p-5">
                  <div className="absolute top-2 right-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => removePersonalExpense(p.id)}
                      className="bg-rose-600 text-white p-2 rounded-full shadow-lg hover:bg-rose-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <label className="text-[10px] font-extrabold text-violet-400 mb-2 uppercase tracking-[0.15em] text-center">{p.name}</label>
                  <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-rose-500 text-xl md:text-2xl font-black text-center">
                    R$ {p.value.toFixed(2)}
                  </div>
                </Card>
              ))}
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden mt-8">
              <div className="absolute -top-10 -right-10 opacity-10 rotate-12 hidden md:block">
                <DollarSign size={200} />
              </div>
              <div className="relative z-10 text-center md:text-left">
                <p className="text-[10px] font-black opacity-80 mb-3 uppercase tracking-[0.3em]">Métrica de Sobrevivência</p>
                <h3 className="text-2xl md:text-4xl lg:text-5xl font-black leading-tight max-w-2xl">
                  Seu faturamento diário vital é de <span className="text-emerald-300 whitespace-nowrap">R$ {dailyTargetToPayAll}</span>.
                </h3>
                <p className="mt-4 md:mt-6 text-xs md:text-sm opacity-70 font-bold border-t border-white/10 pt-4 md:pt-6">
                  Cálculo estratégico baseado em 24 dias trabalhados e no seu custo de vida atual de R$ {totalMonthlyFixed.toFixed(2)}.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-slate-500 text-center p-6">
            <h2 className="text-lg md:text-xl font-medium">Módulo em Desenvolvimento</h2>
            <p className="text-xs md:text-sm">Estamos preparando o simulador de carro e perfil avançado.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-200 overflow-hidden">
      {/* Sidebar Mobile/Desktop */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static shrink-0`}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                  <ChevronRight className="text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">DriveLucro</span>
              </div>
              <button className="md:hidden p-2 text-slate-400" onClick={() => setIsSidebarOpen(false)}><X size={24}/></button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
                >
                  {item.icon}
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-6 border-t border-slate-800 space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-2xl">
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs">JM</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-slate-200">{profile.name}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full py-2 text-[10px] text-slate-500 hover:text-slate-300 transition-colors uppercase font-bold tracking-widest">Sair do App</button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col h-screen relative bg-slate-950 overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shrink-0">
           <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2"><Menu className="text-slate-400" /></button>
           <span className="font-bold text-slate-100">DriveLucro</span>
           <button className="p-2 -mr-2"><Bell className="text-slate-400" size={20} /></button>
        </div>

        {/* Content Area */}
        <div className={`flex-1 w-full mx-auto p-3 md:p-8 max-w-7xl h-full ${activeTab === 'chat' || activeTab === 'goals' ? 'overflow-hidden overflow-y-auto' : 'overflow-y-auto'}`}>
          {renderContent()}
        </div>

        {/* Quick Add Button Mobile (Floating) */}
        {activeTab === 'dashboard' && (
          <button 
            onClick={() => openModal('entry')}
            className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/50 z-30 transform active:scale-90 transition-transform"
          >
            <Plus size={28} />
          </button>
        )}

        <AddDataModal 
          isOpen={isAddModalOpen} 
          initialTab={modalInitialTab}
          onClose={() => setIsAddModalOpen(false)} 
          onAddEntry={addEntry} 
          onAddExpense={addExpense}
          onAddPersonalExpense={addPersonalExpense}
        />
      </main>

      {/* Sidebar Overlay Mobile */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsSidebarOpen(false)} />}
    </div>
  );
};

export default App;
