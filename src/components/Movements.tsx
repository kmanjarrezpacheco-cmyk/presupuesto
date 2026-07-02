import React from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Clapperboard, 
  CircleDollarSign,
  Search,
  Filter
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatCurrency, cn } from '@/src/lib/utils';
import type { Transaction } from '@/src/types';

interface MovementsProps {
  expenses: Transaction[];
  onBack: () => void;
  onSelectExpense: (id: string) => void;
  onRegister: () => void;
}

const getIcon = (iconName: string, type: string) => {
  const colorClass = type === 'income' ? 'text-green-400' : 'text-brand-teal';
  switch (iconName) {
    case 'Utensils': return <Utensils className={`w-4 h-4 ${colorClass}`} />;
    case 'Bus': return <Bus className={`w-4 h-4 ${colorClass}`} />;
    case 'Lightbulb': return <Lightbulb className={`w-4 h-4 ${colorClass}`} />;
    case 'ShoppingBag': return <ShoppingBag className={`w-4 h-4 ${colorClass}`} />;
    case 'Clapperboard': return <Clapperboard className={`w-4 h-4 ${colorClass}`} />;
    default: return <CircleDollarSign className={`w-4 h-4 ${colorClass}`} />;
  }
};

export default function Movements({ expenses, onBack, onSelectExpense, onRegister }: MovementsProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <header className="flex flex-col gap-6 mb-8">
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 pr-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Dashboard</span>
          </button>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white"><Search className="w-4 h-4" /></button>
            <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white"><Filter className="w-4 h-4" /></button>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">Movimientos</h2>
          <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1">Historial completo del mes</p>
        </div>
      </header>

      <div className="glass-card overflow-hidden">
        {expenses.length === 0 ? (
          <div className="p-20 flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <CircleDollarSign className="w-10 h-10 text-slate-700" />
            </div>
            <div>
              <h3 className="text-2xl font-display font-bold text-white mb-2">Tus gastos van a vivir aquí</h3>
              <p className="text-slate-500 max-w-sm mx-auto">cada vez que pagues algo, lo registras y aparece en esta lista</p>
            </div>
            <button 
              onClick={onRegister}
              className="bg-brand-teal text-black px-8 py-3 rounded-xl font-display font-bold hover:scale-[1.02] transition-all"
            >
              Registrar gasto
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {expenses.map((expense, idx) => (
              <motion.button 
                key={expense.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => onSelectExpense(expense.id)}
                className="w-full flex items-center justify-between p-6 hover:bg-white/[0.02] transition-colors group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-opacity-10 transition-all",
                    expense.type === 'income' 
                      ? "group-hover:border-green-400/30 group-hover:bg-green-400" 
                      : "group-hover:border-brand-teal/30 group-hover:bg-brand-teal"
                  )}>
                    {getIcon(expense.icon, expense.type)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white leading-tight mb-1">{expense.category}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
                      {expense.date} 
                      <span className="w-1 h-1 rounded-full bg-slate-800" /> 
                      {expense.type === 'income' ? 'Ingreso' : 'Egreso'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className={cn(
                    "text-lg font-display font-bold",
                    expense.type === 'income' ? "text-green-400" : "text-white"
                  )}>
                    {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
                  </p>
                  <ChevronRight className={cn(
                    "w-4 h-4 transition-colors",
                    expense.type === 'income' ? "group-hover:text-green-400" : "group-hover:text-brand-teal"
                  )} />
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
