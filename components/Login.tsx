
import React, { useState } from 'react';
import { ChevronRight, Lock, Mail, Loader2 } from 'lucide-react';

interface Props {
  onLogin: () => void;
}

export const Login: React.FC<Props> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('demo@drivelucro.com');
  const [pass, setPass] = useState('123456');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] p-4">
      <div className="max-w-md w-full space-y-8 bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-xl">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/20">
            <ChevronRight className="text-white w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">DriveLucro</h2>
          <p className="mt-2 text-slate-400">Acesse sua central de faturamento</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="E-mail"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="password"
                required
                value={pass}
                onChange={e => setPass(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                placeholder="Senha"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-slate-400 cursor-pointer">
              <input type="checkbox" className="mr-2 rounded border-slate-800 bg-slate-950 text-indigo-600" />
              Lembrar-me
            </label>
            <a href="#" className="text-indigo-400 hover:text-indigo-300">Esqueceu a senha?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all transform active:scale-95 shadow-lg shadow-indigo-600/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                <span>Entrar no Cockpit</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-slate-500">
          Não tem uma conta? <a href="#" className="text-indigo-400 font-medium">Assinar agora</a>
        </div>
      </div>
    </div>
  );
};
