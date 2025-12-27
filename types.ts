
export interface Entry {
  id: string;
  date: string;
  source: 'Uber' | '99' | 'InDriver' | 'Particular' | 'Caixinha';
  value: number;
  km: number;
  hours: number;
  rides: number;
}

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  value: number;
  isPersonal?: boolean;
}

export type ExpenseCategory = 
  | 'Combustível'
  | 'Manutenção'
  | 'Seguro'
  | 'Aluguel/Financiamento'
  | 'Alimentação'
  | 'Pedágio'
  | 'Internet'
  | 'IPVA'
  | 'Lavagem'
  | 'Multas'
  | 'Depreciação';

export interface PersonalExpense {
  id: string;
  name: string;
  value: number;
}

export interface Goals {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
  monthlyNetProfit: number;
}

export interface Profile {
  name: string;
  city: string;
  carType: string;
  fuelType: string;
  fuelPrice: number;
  avgKmPerDay: number;
  avgEarningsPerRide: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
