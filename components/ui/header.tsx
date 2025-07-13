'use client';

import { formatDate } from '@/lib/utils';

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            Controle Financeiro
          </h2>
          <p className="text-sm text-gray-600">
            {formatDate(new Date())}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">K</span>
          </div>
        </div>
      </div>
    </header>
  );
}