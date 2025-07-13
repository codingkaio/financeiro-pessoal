'use client';

import { useState, useEffect } from 'react';
import { Transaction, CreditCard } from '@/types';
import { storage } from '@/lib/storage';
import { getCurrentMonth } from '@/lib/utils';

export function useFinancialData() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTransactions(storage.transactions.get());
    setCreditCards(storage.creditCards.get());
    setLoading(false);
  }, []);

  const addTransaction = (transaction: Transaction) => {
    storage.transactions.add(transaction);
    setTransactions(storage.transactions.get());
  };

  const updateTransaction = (id: string, updatedTransaction: Partial<Transaction>) => {
    storage.transactions.update(id, updatedTransaction);
    setTransactions(storage.transactions.get());
  };

  const deleteTransaction = (id: string) => {
    storage.transactions.delete(id);
    setTransactions(storage.transactions.get());
  };

  const addCreditCard = (card: CreditCard) => {
    storage.creditCards.add(card);
    setCreditCards(storage.creditCards.get());
  };

  const updateCreditCard = (id: string, updatedCard: Partial<CreditCard>) => {
    storage.creditCards.update(id, updatedCard);
    setCreditCards(storage.creditCards.get());
  };

  const deleteCreditCard = (id: string) => {
    storage.creditCards.delete(id);
    setCreditCards(storage.creditCards.get());
  };

  const getCurrentMonthTransactions = () => {
    const currentMonth = getCurrentMonth();
    return transactions.filter(t => t.date.startsWith(currentMonth));
  };

  const getTotalIncome = (monthTransactions = getCurrentMonthTransactions()) => {
    return monthTransactions
      .filter(t => t.type === 'income')
      .reduce((total, t) => total + t.amount, 0);
  };

  const getTotalExpenses = (monthTransactions = getCurrentMonthTransactions()) => {
    return monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((total, t) => total + t.amount, 0);
  };

  const getBalance = (monthTransactions = getCurrentMonthTransactions()) => {
    return getTotalIncome(monthTransactions) - getTotalExpenses(monthTransactions);
  };

  const getCreditCardBalance = (cardId: string) => {
    const currentMonth = getCurrentMonth();
    return transactions
      .filter(t => 
        t.creditCardId === cardId && 
        t.type === 'expense' && 
        t.date.startsWith(currentMonth)
      )
      .reduce((total, t) => total + t.amount, 0);
  };

  return {
    transactions,
    creditCards,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCreditCard,
    updateCreditCard,
    deleteCreditCard,
    getCurrentMonthTransactions,
    getTotalIncome,
    getTotalExpenses,
    getBalance,
    getCreditCardBalance,
  };
}