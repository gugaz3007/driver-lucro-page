
import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Target, 
  Receipt, 
  MessageSquare, 
  Home, 
  Car, 
  User,
  TrendingUp,
  Fuel,
  Wrench,
  Shield,
  Utensils,
  MapPin,
  Wifi,
  FileText,
  Waves,
  AlertOctagon,
  ArrowDownCircle
} from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  { name: 'Combustível', icon: <Fuel size={18} /> },
  { name: 'Manutenção', icon: <Wrench size={18} /> },
  { name: 'Seguro', icon: <Shield size={18} /> },
  { name: 'Aluguel/Financiamento', icon: <Home size={18} /> },
  { name: 'Alimentação', icon: <Utensils size={18} /> },
  { name: 'Pedágio', icon: <MapPin size={18} /> },
  { name: 'Internet', icon: <Wifi size={18} /> },
  { name: 'IPVA', icon: <FileText size={18} /> },
  { name: 'Lavagem', icon: <Waves size={18} /> },
  { name: 'Multas', icon: <AlertOctagon size={18} /> },
  { name: 'Depreciação', icon: <ArrowDownCircle size={18} /> },
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Painéis', icon: <LayoutDashboard size={20} /> },
  { id: 'expenses', label: 'Lançamentos', icon: <Receipt size={20} /> },
  { id: 'goals', label: 'Metas', icon: <Target size={20} /> },
  { id: 'home', label: 'Custo de Vida', icon: <Home size={20} /> },
  { id: 'car', label: 'Simulador Carro', icon: <Car size={20} /> },
  { id: 'chat', label: 'Assistente IA', icon: <MessageSquare size={20} /> },
  { id: 'profile', label: 'Perfil', icon: <User size={20} /> },
];

export const APP_SOURCES = ['Uber', '99', 'InDriver', 'Particular', 'Caixinha'];
