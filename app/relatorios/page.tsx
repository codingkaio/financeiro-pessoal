'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { useFinancialData } from '@/hooks/useFinancialData';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Relatorios() {
  const { transactions } = useFinancialData();
  const [selectedPeriod, setSelectedPeriod] = useState('6'); // últimos 6 meses

  // Gerar dados dos últimos meses
  const generateMonthlyData = () => {
    const monthsCount = parseInt(selectedPeriod);
    const endDate = new Date();
    const startDate = subMonths(startOfMonth(endDate), monthsCount - 1);
    
    const months = eachMonthOfInterval({ start: startDate, end: endDate });
    
    return months.map(month => {
      const monthKey = format(month, 'yyyy-MM');
      const monthTransactions = transactions.filter(t => 
        t.date.startsWith(monthKey)
      );
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        month: format(month, 'MMM/yy', { locale: ptBR }),
        entradas: income,
        saidas: expenses,
        saldo: income - expenses,
      };
    });
  };

  // Dados por categoria (último mês)
  const generateCategoryData = () => {
    const currentMonth = getCurrentMonth();
    const currentMonthTransactions = transactions.filter(t => 
      t.date.startsWith(currentMonth) && t.type === 'expense'
    );

    return EXPENSE_CATEGORIES.map(category => {
      const amount = currentMonthTransactions
        .filter(t => t.category === category.id)
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        name: category.name,
        value: amount,
        color: category.color,
      };
    }).filter(item => item.value > 0);
  };

  // Comparação de categorias (últimos meses)
  const generateCategoryComparison = () => {
    const monthsCount = parseInt(selectedPeriod);
    const categories = [...EXPENSE_CATEGORIES];
    
    return categories.map(category => {
      const monthlyData = [];
      
      for (let i = monthsCount - 1; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const monthKey = format(date, 'yyyy-MM');
        const monthTransactions = transactions.filter(t => 
          t.date.startsWith(monthKey) && 
          t.type === 'expense' && 
          t.category === category.id
        );
        
        const amount = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
        
        monthlyData.push({
          month: format(date, 'MMM/yy', { locale: ptBR }),
          [category.name]: amount,
        });
      }
      
      return {
        category: category.name,
        data: monthlyData,
        color: category.color,
      };
    }).filter(item => 
      item.data.some(month => Object.values(month).some(value => typeof value === 'number' && value > 0))
    );
  };

  const monthlyData = generateMonthlyData();
  const categoryData = generateCategoryData();
  const categoryComparison = generateCategoryComparison();

  // Calcular totais do período
  const totalPeriodIncome = monthlyData.reduce((sum, month) => sum + month.entradas, 0);
  const totalPeriodExpenses = monthlyData.reduce((sum, month) => sum + month.saidas, 0);
  const averageMonthlyIncome = totalPeriodIncome / monthlyData.length;
  const averageMonthlyExpenses = totalPeriodExpenses / monthlyData.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
        <Select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          options={[
            { value: '3', label: 'Últimos 3 meses' },
            { value: '6', label: 'Últimos 6 meses' },
            { value: '12', label: 'Último ano' },
          ]}
        />
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Total de Entradas</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(totalPeriodIncome)}
            </p>
            <p className="text-xs text-gray-500">
              Média: {formatCurrency(averageMonthlyIncome)}/mês
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Total de Saídas</p>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(totalPeriodExpenses)}
            </p>
            <p className="text-xs text-gray-500">
              Média: {formatCurrency(averageMonthlyExpenses)}/mês
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Saldo do Período</p>
            <p className={`text-2xl font-bold ${
              (totalPeriodIncome - totalPeriodExpenses) >= 0 ? 'text-blue-600' : 'text-red-600'
            }`}>
              {formatCurrency(totalPeriodIncome - totalPeriodExpenses)}
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Total de Transações</p>
            <p className="text-2xl font-bold text-gray-900">
              {transactions.length}
            </p>
          </div>
        </Card>
      </div>

      {/* Gráfico de evolução mensal */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Evolução Mensal - Entradas vs Saídas
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            <Legend />
            <Bar dataKey="entradas" fill="#10b981" name="Entradas" />
            <Bar dataKey="saidas" fill="#ef4444" name="Saídas" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Gráfico de saldo mensal */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Evolução do Saldo Mensal
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            <Line 
              type="monotone" 
              dataKey="saldo" 
              stroke="#3b82f6" 
              strokeWidth={3}
              name="Saldo"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de pizza - Gastos por categoria do mês atual */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Gastos por Categoria (Mês Atual)
          </h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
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

        {/* Top categorias */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Maiores Gastos por Categoria
          </h3>
          <div className="space-y-3">
            {categoryData
              .sort((a, b) => b.value - a.value)
              .slice(0, 5)
              .map((category, index) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <span className="font-bold text-red-600">
                    {formatCurrency(category.value)}
                  </span>
                </div>
              ))}
            {categoryData.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Nenhum gasto registrado este mês
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}