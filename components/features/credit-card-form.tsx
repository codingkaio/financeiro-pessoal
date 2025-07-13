'use client';

import { useState } from 'react';
import { CreditCard } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { generateId } from '@/lib/utils';
import { CREDIT_CARD_BRANDS } from '@/lib/constants';
import { useFinancialData } from '@/hooks/useFinancialData';

interface CreditCardFormProps {
  onSuccess?: () => void;
  editingCard?: CreditCard;
}

export function CreditCardForm({ onSuccess, editingCard }: CreditCardFormProps) {
  const { addCreditCard, updateCreditCard } = useFinancialData();
  
  const [formData, setFormData] = useState({
    name: editingCard?.name || '',
    brand: editingCard?.brand || '',
    limit: editingCard?.limit?.toString() || '',
    dueDate: editingCard?.dueDate?.toString() || '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome do cartão é obrigatório';
    }

    if (!formData.brand) {
      newErrors.brand = 'Bandeira é obrigatória';
    }

    if (!formData.limit || parseFloat(formData.limit) <= 0) {
      newErrors.limit = 'Limite deve ser maior que zero';
    }

    if (!formData.dueDate || parseInt(formData.dueDate) < 1 || parseInt(formData.dueDate) > 31) {
      newErrors.dueDate = 'Dia de vencimento deve ser entre 1 e 31';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const cardData: CreditCard = {
      id: editingCard?.id || generateId(),
      name: formData.name.trim(),
      brand: formData.brand,
      limit: parseFloat(formData.limit),
      dueDate: parseInt(formData.dueDate),
      createdAt: editingCard?.createdAt || new Date().toISOString(),
    };

    if (editingCard) {
      updateCreditCard(editingCard.id, cardData);
    } else {
      addCreditCard(cardData);
    }

    // Reset form
    setFormData({
      name: '',
      brand: '',
      limit: '',
      dueDate: '',
    });
    
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Nome do Cartão"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            setErrors({ ...errors, name: '' });
          }}
          error={errors.name}
          placeholder="Ex: Cartão Principal, Nubank, etc."
        />

        <Select
          label="Bandeira"
          value={formData.brand}
          onChange={(e) => {
            setFormData({ ...formData, brand: e.target.value });
            setErrors({ ...errors, brand: '' });
          }}
          options={[
            { value: '', label: 'Selecione a bandeira' },
            ...CREDIT_CARD_BRANDS.map(brand => ({ value: brand, label: brand }))
          ]}
          error={errors.brand}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Limite"
          type="number"
          step="0.01"
          min="0"
          value={formData.limit}
          onChange={(e) => {
            setFormData({ ...formData, limit: e.target.value });
            setErrors({ ...errors, limit: '' });
          }}
          error={errors.limit}
          placeholder="0,00"
        />

        <Input
          label="Dia do Vencimento"
          type="number"
          min="1"
          max="31"
          value={formData.dueDate}
          onChange={(e) => {
            setFormData({ ...formData, dueDate: e.target.value });
            setErrors({ ...errors, dueDate: '' });
          }}
          error={errors.dueDate}
          placeholder="Ex: 15"
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="submit" variant="primary">
          {editingCard ? 'Atualizar' : 'Adicionar'} Cartão
        </Button>
      </div>
    </form>
  );
}