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
  Calendar,
  Tag,
  CreditCard,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatCurrency, cn } from '@/src/lib/utils';
import type { Transaction } from '@/src/types';

interface DetailProps {
  expense?: Transaction;
  onBack: () => void;
}

const getIcon = (iconName: string, type: string) => {
  const colorClass = type === 'income' ? 'text-green-400' : 'text-brand-teal';
  switch (iconName) {
    case 'Utensils': return <Utensils className={`w-6 h-6 ${colorClass}`} />;
    case 'Bus': return <Bus className={`w-6 h-6 ${colorClass}`} />;
    case 'Lightbulb': return <Lightbulb className={`w-6 h-6 ${colorClass}`} />;
    case 'ShoppingBag': return <ShoppingBag className={`w-6 h-6 ${colorClass}`} />;
    case 'Clapperboard': return <Clapperboard className={`w-6 h-6 ${colorClass}`} />;
    default: return <CircleDollarSign className={`w-6 h-6 ${colorClass}`} />;
  }
};

export default function Detail({ expense, onBack }: DetailProps) {
  if (!expense) {
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <header className="flex items-center mb-8">
          <button 
            onClick={onBack}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 pr-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Volver</span>
          </button>
        </header>

        <div className="glass-card p-20 flex flex-col items-center text-center justify-center min-h-[400px]">
          <p className="text-slate-500 font-medium italic">Selecciona un gasto en Movimientos para ver el detalle</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <header className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 pr-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Volver</span>
        </button>
        <button 
          className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 font-bold text-xs uppercase tracking-wider cursor-not-allowed"
        >
          Editar
        </button>
      </header>

      <div className="glass-card overflow-hidden">
        <div className={cn(
          "p-8 border-b border-white/5 flex flex-col items-center text-center",
          expense.type === 'income' ? "bg-green-400/5" : "bg-brand-teal/5"
        )}>
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center mb-4 neon-glow",
            expense.type === 'income' ? "bg-green-400/10 border-green-400/20" : "bg-brand-teal/10 border-brand-teal/20"
          )}>
            {getIcon(expense.icon, expense.type)}
          </div>
          <h2 className={cn(
            "text-3xl font-display font-bold mb-1",
            expense.type === 'income' ? "text-green-400" : "text-white"
          )}>
            {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
          </h2>
          <p className={cn(
            "text-sm font-bold uppercase tracking-[0.2em]",
            expense.type === 'income' ? "text-green-400" : "text-brand-teal"
          )}>{expense.category}</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-0.5">Fecha de Transacción</p>
                  <p className="text-sm font-semibold text-white">{expense.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-0.5">Categoría</p>
                  <p className="text-sm font-semibold text-white">{expense.category}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-0.5">Método de Pago</p>
                  <p className="text-sm font-semibold text-white">{expense.paymentMethod || 'Efectivo / Registro Manual'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-0.5">Referencia</p>
                  <p className="text-sm font-semibold text-white">#{expense.id.padStart(6, '0')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5">
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2">Descripción / Notas</p>
            <p className="text-sm text-slate-300 leading-relaxed italic mb-4">
              {expense.description || (expense.type === 'income' ? "Ingreso registrado manualmente." : "Gasto registrado rápidamente tras el pago realizado.")}
            </p>
            {expense.observations && (
              <>
                <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2">Observaciones adicionales</p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {expense.observations}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
