import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Clapperboard, 
  CircleDollarSign,
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import type { Transaction } from '@/src/types';

interface RegisterExpenseProps {
  onBack: () => void;
  onSave: (expense: Omit<Transaction, 'id' | 'date'>) => void;
}

const CATEGORIES = [
  { id: 'Alimentación', icon: 'Utensils', label: '🍔 Alimentación' },
  { id: 'Transporte', icon: 'Bus', label: '🚌 Transporte' },
  { id: 'Servicios públicos', icon: 'Lightbulb', label: '💡 Servicios' },
  { id: 'Ropa y compras', icon: 'ShoppingBag', label: '👕 Compras' },
  { id: 'Entretenimiento', icon: 'Clapperboard', label: '🎬 Ocio' },
];

export default function RegisterExpense({ onBack, onSave }: RegisterExpenseProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Por favor ingresa un monto válido.');
      return;
    }

    if (!category) {
      setError('Selecciona una categoría.');
      return;
    }

    const selectedCat = CATEGORIES.find(c => c.id === category);
    
    onSave({
      amount: numAmount,
      category: category,
      icon: selectedCat?.icon || 'CircleDollarSign',
      description: description || 'Gasto registrado manualmente.',
      type: 'expense'
    });

    setIsSuccess(true);
    setTimeout(() => {
      onBack();
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-xl mx-auto"
    >
      <header className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 pr-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Cancelar</span>
        </button>
        <div className="text-right">
          <h2 className="text-xl font-display font-bold text-white tracking-tight">Nuevo Gasto</h2>
          <p className="text-[10px] text-brand-teal uppercase font-bold tracking-widest">Registro rápido</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-8 space-y-8">
          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Monto del gasto (COP)</label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-display font-bold text-slate-500">$</span>
              <input 
                type="text" 
                value={amount}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setAmount(val ? new Intl.NumberFormat('es-CO').format(parseInt(val)) : '');
                }}
                placeholder="0"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-6 text-4xl font-display font-bold text-white focus:border-brand-teal/50 focus:bg-brand-teal/5 outline-none transition-all placeholder:text-slate-800"
                autoFocus
              />
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Categoría</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all",
                    category === cat.id 
                      ? "bg-brand-teal/10 border-brand-teal text-brand-teal shadow-lg shadow-brand-teal/10" 
                      : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300"
                  )}
                >
                  <span className="text-xs font-bold whitespace-nowrap">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Nota (opcional)</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="¿En qué gastaste?"
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-brand-teal/50 outline-none transition-all placeholder:text-slate-700 min-h-[100px] resize-none"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 text-red-400 bg-red-400/10 p-4 rounded-xl border border-red-400/20"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="text-xs font-bold uppercase tracking-wider">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          type="submit"
          disabled={isSuccess}
          className={cn(
            "w-full py-6 rounded-2xl font-display font-bold text-xl flex items-center justify-center gap-3 transition-all active:scale-[0.98]",
            isSuccess 
              ? "bg-green-500 text-black shadow-lg shadow-green-500/20" 
              : "bg-brand-teal text-black shadow-lg shadow-brand-teal/20 hover:shadow-brand-teal/40 hover:scale-[1.02]"
          )}
        >
          {isSuccess ? (
            <>
              <CheckCircle2 className="w-6 h-6" />
              <span>Gasto Guardado</span>
            </>
          ) : (
            <>
              <Save className="w-6 h-6" />
              <span>Guardar Gasto</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
}
