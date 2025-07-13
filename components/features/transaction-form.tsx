'use client';

import { useState } from 'react';
import { Transaction } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { generateId } from '@/lib/utils';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '@/lib/constants';
import { useFinancialData } from '@/hooks/useFinancialData';

interface TransactionFormProps {
  onSuccess?: () => void;
  editingTransaction?: Transaction;
}

export function TransactionForm({ onSuccess, editingTransaction }: TransactionFormProps) {
  const { addTransaction, updateTransaction, creditCards } = useFinancialData();
  
  const [formData, setFormData] = useState({
    type: editingTransaction?.type || 'expense' as 'income' | 'expense',
    amount: editingTransaction?.amount?.toString() || '',
    description: editingTransaction?.description || '',
    category: editingTransaction?.category || '',
    paymentMethod: editingTransaction?.paymentMethod || 'money' as Transaction['paymentMethod'],
    creditCardId: editingTransaction?.creditCardId || '',
    date: editingTransaction?.date || new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Valor deve ser maior que zero';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (!formData.category) {
      newErrors.category = 'Categoria é obrigatória';
    }

    if (formData.paymentMethod === 'credit' && !formData.creditCardId) {
      newErrors.creditCardId = 'Cartão de crédito é obrigatório';
    }

    if (!formData.date) {
      newErrors.date = 'Data é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const transactionData: Transaction = {
      id: editingTransaction?.id || generateId(),
      type: formData.type,
      amount: parseFloat(formData.amount),
      description: formData.description.trim(),
      category: formData.category,
      paymentMethod: formData.paymentMethod,
      creditCardId: formData.paymentMethod === 'credit' ? formData.creditCardId : undefined,
      date: formData.date,
      createdAt: editingTransaction?.createdAt || new Date().toISOString(),
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }

    // Reset form
    setFormData({
      type: 'expense',
      amount: '',
      description: '',
      category: '',
      paymentMethod: 'money',
      creditCardId: '',
      date: new Date().toISOString().split('T')[0],
    });
    
    onSuccess?.();
  };

  const categories = formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Tipo"
          value={formData.type}
          onChange={(e) => {
            setFormData({ ...formData, type: e.target.value as 'income' | 'expense', category: '' });
            setErrors({ ...errors, type: '' });
          }}
          options={[
            { value: 'income', label: 'Entrada' },
            { value: 'expense', label: 'Saída' },
          ]}
          error={errors.type}
        />

        <Input
          label="Valor"
          type="number"
          step="0.01"
          min="0"
          value={formData.amount}
          onChange={(e) => {
            setFormData({ ...formData, amount: e.target.value });
            setErrors({ ...errors, amount: '' });
          }}
          error={errors.amount}
          placeholder="0,00"
        />
      </div>

      <Input
        label="Descrição"
        value={formData.description}
        onChange={(e) => {
          setFormData({ ...formData, description: e.target.value });
          setErrors({ ...errors, description: '' });
        }}
        error={errors.description}
        placeholder="Ex: Supermercado, Salário, etc."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Categoria"
          value={formData.category}
          onChange={(e) => {
            setFormData({ ...formData, category: e.target.value });
            setErrors({ ...errors, category: '' });
          }}
          options={[
            { value: '', label: 'Selecione uma categoria' },
            ...categories.map(cat => ({ value: cat.id, label: cat.name }))
          ]}
          error={errors.category}
        />

        <Select
          label="Forma de Pagamento"
          value={formData.paymentMethod}
          onChange={(e) => {
            setFormData({ 
              ...formData, 
              paymentMethod: e.target.value as Transaction['paymentMethod'],
              creditCardId: e.target.value !== 'credit' ? '' : formData.creditCardId
            });
            setErrors({ ...errors, paymentMethod: '' });
          }}
          options={PAYMENT_METHODS.map(method => ({ value: method.id, label: method.name }))}
          error={errors.paymentMethod}
        />
      </div>

      {formData.paymentMethod === 'credit' && (
        <Select
          label="Cartão de Crédito"
          value={formData.creditCardId}
          onChange={(e) => {
            setFormData({ ...formData, creditCardId: e.target.value });
            setErrors({ ...errors, creditCardId: '' });
          }}
          options={[
            { value: '', label: 'Selecione um cartão' },
            ...creditCards.map(card => ({ value: card.id, label: card.name }))
          ]}
          error={errors.creditCardId}
        />
      )}

      <Input
        label="Data"
        type="date"
        value={formData.date}
        onChange={(e) => {
          setFormData({ ...formData, date: e.target.value });
          setErrors({ ...errors, date: '' });
        }}
        error={errors.date}
      />

      <div className="flex justify-end space-x-2">
        <Button type="submit" variant="primary">
          {editingTransaction ? 'Atualizar' : 'Adicionar'} Transação
        </Button>
      </div>
    </form>
  );
}