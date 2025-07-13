'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCardForm } from '@/components/features/credit-card-form';
import { useFinancialData } from '@/hooks/useFinancialData';
import { formatCurrency } from '@/lib/utils';
import { CreditCard } from '@/types';
import { FiPlus, FiEdit2, FiTrash2, FiCreditCard } from 'react-icons/fi';

export default function Cartoes() {
  const { creditCards, deleteCreditCard, getCreditCardBalance } = useFinancialData();
  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | undefined>();

  const handleEdit = (card: CreditCard) => {
    setEditingCard(card);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cartão? Todas as transações vinculadas serão mantidas.')) {
      deleteCreditCard(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Cartões de Crédito</h1>
        <Button 
          onClick={() => {
            setEditingCard(undefined);
            setShowForm(true);
          }}
          className="flex items-center space-x-2"
        >
          <FiPlus size={20} />
          <span>Novo Cartão</span>
        </Button>
      </div>

      {/* Formulário */}
      {showForm && (
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {editingCard ? 'Editar' : 'Novo'} Cartão
            </h2>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowForm(false);
                setEditingCard(undefined);
              }}
            >
              Cancelar
            </Button>
          </div>
          <CreditCardForm 
            editingCard={editingCard}
            onSuccess={() => {
              setShowForm(false);
              setEditingCard(undefined);
            }}
          />
        </Card>
      )}

      {/* Lista de cartões */}
      {creditCards.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FiCreditCard size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum cartão cadastrado
            </h3>
            <p className="text-gray-500 mb-4">
              Adicione seus cartões de crédito para controlar os gastos
            </p>
            <Button onClick={() => setShowForm(true)}>
              Adicionar Primeiro Cartão
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {creditCards.map(card => {
            const currentBalance = getCreditCardBalance(card.id);
            const usagePercentage = (currentBalance / card.limit) * 100;
            const availableLimit = card.limit - currentBalance;
            
            return (
              <Card key={card.id} className="relative">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{card.name}</h3>
                    <p className="text-sm text-gray-600">{card.brand}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(card)}
                    >
                      <FiEdit2 size={16} />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(card.id)}
                    >
                      <FiTrash2 size={16} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">Limite Total</span>
                      <span>{formatCurrency(card.limit)}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">Fatura Atual</span>
                      <span className="text-red-600 font-medium">
                        {formatCurrency(currentBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="font-medium">Limite Disponível</span>
                      <span className="text-green-600 font-medium">
                        {formatCurrency(availableLimit)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Utilização</span>
                      <span>{usagePercentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all ${
                          usagePercentage > 80 ? 'bg-red-500' : 
                          usagePercentage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">
                      Vencimento: dia {card.dueDate} de cada mês
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}