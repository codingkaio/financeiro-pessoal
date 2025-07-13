'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiRepeat, FiCreditCard, FiBarChart, FiMenu, FiX } from 'react-icons/fi';

const menuItems = [
  {
    href: '/dashboard',
    icon: FiHome,
    label: 'Dashboard',
  },
  {
    href: '/transacoes',
    icon: FiRepeat,
    label: 'Transações',
  },
  {
    href: '/cartoes',
    icon: FiCreditCard,
    label: 'Cartões',
  },
  {
    href: '/relatorios',
    icon: FiBarChart,
    label: 'Relatórios',
  },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        flex flex-col bg-slate-900 text-white
        transition-all duration-300 ease-in-out
        ${isCollapsed ? '-translate-x-full lg:translate-x-0 lg:w-16' : 'w-64'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h1 className={`font-bold text-xl transition-opacity duration-300 ${
            isCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'
          }`}>
            FinanceiroKaio
          </h1>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-slate-700 transition-colors lg:hidden"
          >
            {isCollapsed ? <FiMenu size={20} /> : <FiX size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center space-x-3 p-3 rounded-lg
                      transition-all duration-200
                      ${isActive 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                      }
                      ${isCollapsed ? 'lg:justify-center' : ''}
                    `}
                    onClick={() => {
                      // Close sidebar on mobile after navigation
                      if (window.innerWidth < 1024) {
                        setIsCollapsed(true);
                      }
                    }}
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    <span className={`font-medium transition-opacity duration-300 ${
                      isCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'
                    }`}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className={`p-4 border-t border-slate-700 transition-opacity duration-300 ${
          isCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'
        }`}>
          <p className="text-xs text-slate-400 text-center">
            © 2024 FinanceiroKaio
          </p>
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setIsCollapsed(false)}
        className={`
          fixed top-4 left-4 z-30 p-2 bg-slate-900 text-white rounded-lg
          lg:hidden transition-opacity duration-300
          ${isCollapsed ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
      >
        <FiMenu size={20} />
      </button>
    </>
  );
}