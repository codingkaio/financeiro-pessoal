'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { TransactionForm } from '@/components/features/transaction-form';
import { useFinancialData } from '@/hooks/useFinancialData';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Transaction } from '@/types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '@/lib/constants';
import { FiPlus, FiEdit2, FiTrash2, FiFilter } from 'react-icons/fi';

export default function Transacoes() {
  const { transactions, deleteTransaction, creditCards } = useFinancialData();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  
  // Filtros
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    paymentMethod: '',
    startDate: '',
    endDate: '',
    search: '',
  });

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  const filteredTransactions = transactions.filter(transaction => {
    if (filters.type && transaction.type !== filters.type) return false;
    if (filters.category && transaction.category !== filters.category) return false;
    if (filters.paymentMethod && transaction.paymentMethod !== filters.paymentMethod) return false;
    if (filters.startDate && transaction.date < filters.startDate) return false;
    if (filters.endDate && transaction.date > filters.endDate) return false;
    if (filters.search && !transaction.description.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      deleteTransaction(id);
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = allCategories.find(cat => cat.id === categoryId);
    return category?.name || categoryId;
  };

  const getPaymentMethodName = (methodId: string) => {
    const method = PAYMENT_METHODS.find(m => m.id === methodId);
    return method?.name || methodId;
  };

  const getCreditCardName = (cardId?: string) => {
    if (!cardId) return '-';
    const card = creditCards.find(c => c.id === cardId);
    return card?.name || 'Cartão não encontrado';
  };

  const clearFilters = () => {
    setFilters({
      type: '',
      category: '',
      paymentMethod: '',
      startDate: '',
      endDate: '',
      search: '',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Transações</h1>
        <Button 
          onClick={() => {
            setEditingTransaction(undefined);
            setShowForm(true);
          }}
          className="flex items-center space-x-2"
        >
          <FiPlus size={20} />
          <span>Nova Transação</span>
        </Button>
      </div>

      {/* Formulário */}
      {showForm && (
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {editingTransaction ? 'Editar' : 'Nova'} Transação
            </h2>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowForm(false);
                setEditingTransaction(undefined);
              }}
            >
              Cancelar
            </Button>
          </div>
          <TransactionForm 
            editingTransaction={editingTransaction}
            onSuccess={() => {
              setShowForm(false);
              setEditingTransaction(undefined);
            }}
          />
        </Card>
      )}

      {/* Filtros */}
      <Card>
        <div className="flex items-center space-x-2 mb-4">
          <FiFilter className="text-gray-500" />
          <h3 className="font-medium">Filtros</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Input
            placeholder="Buscar descrição..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          
          <Select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value, category: '' })}
            options={[
              { value: '', label: 'Todos os tipos' },
              { value: 'income', label: 'Entradas' },
              { value: 'expense', label: 'Saídas' },
            ]}
          />

          <Select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            options={[
              { value: '', label: 'Todas as categorias' },
              ...allCategories
                .filter(cat => !filters.type || cat.type === filters.type)
                .map(cat => ({ value: cat.id, label: cat.name }))
            ]}
          />

          <Select
            value={filters.paymentMethod}
            onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
            options={[
              { value: '', label: 'Todas as formas' },
              ...PAYMENT_METHODS.map(method => ({ value: method.id, label: method.name }))
            ]}
          />

          <Input
            type="date"
            placeholder="Data inicial"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />

          <Input
            type="date"
            placeholder="Data final"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>

        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={clearFilters}>
            Limpar Filtros
          </Button>
        </div>
      </Card>

      {/* Lista de transações */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Transações ({filteredTransactions.length})
          </h3>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nenhuma transação encontrada
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Data</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Descrição</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Forma de Pagamento</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Cartão</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-900">Valor</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map(transaction => (
                  <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{formatDate(transaction.date)}</td>
                    <td className="py-3 px-4">{transaction.description}</td>
                    <td className="py-3 px-4">{getCategoryName(transaction.category)}</td>
                    <td className="py-3 px-4">{getPaymentMethodName(transaction.paymentMethod)}</td>
                    <td className="py-3 px-4">{getCreditCardName(transaction.creditCardId)}</td>
                    <td className={`py-3 px-4 text-right font-medium ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleEdit(transaction)}
                        >
                          <FiEdit2 size={16} />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(transaction.id)}
                        >
                          <FiTrash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}