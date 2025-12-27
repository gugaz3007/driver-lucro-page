
import React, { useState, useEffect } from 'react';
import { X, DollarSign, Fuel, Home, Target, Calendar } from 'lucide-react';
import { APP_SOURCES, EXPENSE_CATEGORIES } from '../constants';

interface Props {
  isOpen: boolean;
  initialTab?: 'entry' | 'expense' | 'personal';
  onClose: () => void;
  onAddEntry: (data: any) => void;
  onAddExpense: (data: any) => void;
  onAddPersonalExpense: (data: any) => void;
}

export const AddDataModal: React.FC<Props> = ({ isOpen, initialTab = 'entry', onClose, onAddEntry, onAddExpense, onAddPersonalExpense }) => {
  const [type, setType] = useState<'entry' | 'expense' | 'personal'>(initialTab);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    value: '',
    source: 'Uber',
    category: 'Combustível',
    name: '',
    km: '',
    hours: '',
    rides: '1'
  });

  useEffect(() => {
    if (isOpen) {
      setType(initialTab);
      setFormData(prev => ({
        ...prev,
        date: new Date().toISOString().split('T')[0]
      }));
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericValue = parseFloat(formData.value);
    if (isNaN(numericValue)) return;

    if (type === 'entry') {
      onAddEntry({
        id: Date.now().toString(),
        date: formData.date,
        value: numericValue,
        source: formData.source,
        km: parseFloat(formData.km) || 0,
        hours: parseFloat(formData.hours) || 0,
        rides: parseInt(formData.rides) || 1
      });
    } else if (type === 'expense') {
      onAddExpense({
        id: Date.now().toString(),
        date: formData.date,
        value: numericValue,
        category: formData.category,
        isPersonal: false
      });
    } else if (type === 'personal') {
      onAddPersonalExpense({
        id: Date.now().toString(),
        name: formData.name || 'Gasto Extra',
        value: numericValue
      });
    }
    
    setFormData({
      date: new Date().toISOString().split('T')[0],
      value: '',
      source: 'Uber',
      category: 'Combustível',
      name: '',
      km: '',
      hours: '',
      rides: '1'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-lg rounded-t-3xl md:rounded-3xl border border-slate-800 p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[95vh] no-scrollbar">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Novo Registro</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
            <X className="text-slate-400" />
          </button>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl mb-6">
          <button 
            onClick={() => setType('entry')}
            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all uppercase tracking-widest ${type === 'entry' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500'}`}
          >
            Faturamento
          </button>
          <button 
            onClick={() => setType('expense')}
            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all uppercase tracking-widest ${type === 'expense' ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20' : 'text-slate-500'}`}
          >
            Gasto Carro
          </button>
          <button 
            onClick={() => setType('personal')}
            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all uppercase tracking-widest ${type === 'personal' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-500'}`}
          >
            Casa
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Valor Total (R$)</label>
              <input 
                type="number" step="0.01" required
                value={formData.value}
                onChange={e => setFormData({...formData, value: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-3xl font-black text-white outline-none focus:border-indigo-500 text-center shadow-inner"
                placeholder="0,00"
                autoFocus
              />
            </div>

            {type !== 'personal' && (
              <div className="col-span-2">
                <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Data do Lançamento</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                  <input 
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 pl-12 text-white outline-none font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {type === 'entry' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Origem do Ganho</label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold"
                  value={formData.source}
                  onChange={e => setFormData({...formData, source: e.target.value as any})}
                >
                  {APP_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">KM Rodados</label>
                <input type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold text-center" value={formData.km} onChange={e => setFormData({...formData, km: e.target.value})} placeholder="0"/>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Horas Online</label>
                <input type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold text-center" value={formData.hours} onChange={e => setFormData({...formData, hours: e.target.value})} placeholder="0"/>
              </div>
            </div>
          )}

          {type === 'expense' && (
            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Categoria da Despesa</label>
              <select 
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as any})}
              >
                {EXPENSE_CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          )}

          {type === 'personal' && (
            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Descrição do Gasto Casa</label>
              <input 
                type="text" required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold text-center"
                placeholder="Ex: Farmácia, Mercado..."
              />
            </div>
          )}

          <button 
            type="submit"
            className={`w-full py-5 rounded-2xl font-black text-white transition-all transform active:scale-95 mt-4 shadow-xl uppercase tracking-widest text-sm ${
              type === 'entry' ? 'bg-emerald-600 shadow-emerald-600/20' : 
              type === 'expense' ? 'bg-rose-600 shadow-rose-600/20' : 
              'bg-violet-600 shadow-violet-600/20'
            }`}
          >
            Confirmar Registro
          </button>
        </form>
      </div>
    </div>
  );
};
