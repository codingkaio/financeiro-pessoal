export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  paymentMethod: 'money' | 'debit' | 'credit' | 'pix';
  creditCardId?: string;
  date: string;
  createdAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  brand: string;
  limit: number;
  dueDate: number; // day of month
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
}

export interface MonthlyReport {
  month: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionsByCategory: { [category: string]: number };
}