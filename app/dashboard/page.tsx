'use client';

import { Card } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { useFinancialData } from '@/hooks/useFinancialData';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiCreditCard } from 'react-icons/fi';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

export default function Dashboard() {
  const { 
    loading, 
    getTotalIncome, 
    getTotalExpenses, 
    getBalance,
    getCurrentMonthTransactions,
    creditCards,
    getCreditCardBalance
  } = useFinancialData();

  if (loading) {
    return <div className="flex items-center justify-center h-64">Carregando...</div>;
  }

  const monthTransactions = getCurrentMonthTransactions();
  const totalIncome = getTotalIncome(monthTransactions);
  const totalExpenses = getTotalExpenses(monthTransactions);
  const balance = getBalance(monthTransactions);

  // Dados para o gráfico de pizza (gastos por categoria)
  const expensesByCategory = EXPENSE_CATEGORIES.map(category => {
    const amount = monthTransactions
      .filter(t => t.type === 'expense' && t.category === category.id)
      .reduce((total, t) => total + t.amount, 0);
    
    return {
      name: category.name,
      value: amount,
      color: category.color
    };
  }).filter(item => item.value > 0);

  // Total de faturas dos cartões
  const totalCreditCardBalance = creditCards.reduce((total, card) => {
    return total + getCreditCardBalance(card.id);
  }, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      
      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Entradas</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(totalIncome)}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-red-100 rounded-lg">
              <FiTrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Saídas</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(totalExpenses)}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className={`p-2 rounded-lg ${balance >= 0 ? 'bg-blue-100' : 'bg-red-100'}`}>
              <FiDollarSign className={`w-6 h-6 ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Saldo</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                {formatCurrency(balance)}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiCreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Faturas</p>
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(totalCreditCardBalance)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de pizza - Gastos por categoria */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Gastos por Categoria
          </h3>
          {expensesByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expensesByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expensesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              Nenhum gasto registrado este mês
            </div>
          )}
        </Card>

        {/* Gráfico de barras - Entradas vs Saídas */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Entradas vs Saídas
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                {
                  name: 'Este Mês',
                  entradas: totalIncome,
                  saidas: totalExpenses,
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Bar dataKey="entradas" fill="#10b981" name="Entradas" />
              <Bar dataKey="saidas" fill="#ef4444" name="Saídas" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Cartões de crédito */}
      {creditCards.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Cartões de Crédito
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {creditCards.map(card => {
              const currentBalance = getCreditCardBalance(card.id);
              const usagePercentage = (currentBalance / card.limit) * 100;
              
              return (
                <div key={card.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{card.name}</h4>
                    <span className="text-sm text-gray-500">{card.brand}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Usado: {formatCurrency(currentBalance)}</span>
                      <span>Limite: {formatCurrency(card.limit)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all ${
                          usagePercentage > 80 ? 'bg-red-500' : 
                          usagePercentage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600">
                      {usagePercentage.toFixed(1)}% do limite utilizado
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}