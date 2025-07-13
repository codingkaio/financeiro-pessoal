import { Transaction, CreditCard } from '@/types';

const TRANSACTIONS_KEY = 'financial-control-transactions';
const CREDIT_CARDS_KEY = 'financial-control-credit-cards';

export const storage = {
  transactions: {
    get(): Transaction[] {
      if (typeof window === 'undefined') return [];
      const data = localStorage.getItem(TRANSACTIONS_KEY);
      return data ? JSON.parse(data) : [];
    },
    set(transactions: Transaction[]): void {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    },
    add(transaction: Transaction): void {
      const transactions = this.get();
      transactions.push(transaction);
      this.set(transactions);
    },
    update(id: string, updatedTransaction: Partial<Transaction>): void {
      const transactions = this.get();
      const index = transactions.findIndex(t => t.id === id);
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updatedTransaction };
        this.set(transactions);
      }
    },
    delete(id: string): void {
      const transactions = this.get();
      const filtered = transactions.filter(t => t.id !== id);
      this.set(filtered);
    }
  },

  creditCards: {
    get(): CreditCard[] {
      if (typeof window === 'undefined') return [];
      const data = localStorage.getItem(CREDIT_CARDS_KEY);
      return data ? JSON.parse(data) : [];
    },
    set(cards: CreditCard[]): void {
      localStorage.setItem(CREDIT_CARDS_KEY, JSON.stringify(cards));
    },
    add(card: CreditCard): void {
      const cards = this.get();
      cards.push(card);
      this.set(cards);
    },
    update(id: string, updatedCard: Partial<CreditCard>): void {
      const cards = this.get();
      const index = cards.findIndex(c => c.id === id);
      if (index !== -1) {
        cards[index] = { ...cards[index], ...updatedCard };
        this.set(cards);
      }
    },
    delete(id: string): void {
      const cards = this.get();
      const filtered = cards.filter(c => c.id !== id);
      this.set(filtered);
    }
  }
};