import React, { useState } from 'react';
import { 
  ArrowLeft, 
  CircleDollarSign,
  Save,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  User,
  TrendingUp,
  Gift,
  PlusCircle,
  RefreshCcw,
  Banknote,
  Calendar,
  Wallet,
  CreditCard,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import type { Transaction } from '@/src/types';

interface RegisterIncomeProps {
  onBack: () => void;
  onSave: (income: Omit<Transaction, 'id' | 'date'>) => void;
}

const CATEGORIES = [
  { id: 'Salario', icon: 'Briefcase', label: '💰 Salario' },
  { id: 'Trabajo independiente', icon: 'User', label: '👨‍💻 Freelance' },
  { id: 'Negocio', icon: 'TrendingUp', label: '📈 Negocio' },
  { id: 'Inversiones', icon: 'Banknote', label: '🏛️ Inversiones' },
  { id: 'Regalo', icon: 'Gift', label: '🎁 Regalo' },
  { id: 'Bonificación', icon: 'PlusCircle', label: '⭐ Bonificación' },
  { id: 'Reembolso', icon: 'RefreshCcw', label: '🔄 Reembolso' },
  { id: 'Otro', icon: 'Zap', label: '✨ Otro' },
];

const PAYMENT_METHODS = [
  { id: 'Efectivo', icon: 'Banknote', label: 'Efectivo' },
  { id: 'Cuenta bancaria', icon: 'CreditCard', label: 'Cuenta bancaria' },
  { id: 'Nequi', icon: 'Wallet', label: 'Nequi' },
  { id: 'Daviplata', icon: 'Wallet', label: 'Daviplata' },
  { id: 'Tarjeta', icon: 'CreditCard', label: 'Tarjeta' },
  { id: 'Otro', icon: 'Zap', label: 'Otro' },
];

export default function RegisterIncome({ onBack, onSave }: RegisterIncomeProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [observations, setObservations] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'User': return <User className="w-5 h-5" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5" />;
      case 'Banknote': return <Banknote className="w-5 h-5" />;
      case 'Gift': return <Gift className="w-5 h-5" />;
      case 'PlusCircle': return <PlusCircle className="w-5 h-5" />;
      case 'RefreshCcw': return <RefreshCcw className="w-5 h-5" />;
      case 'Zap': return <Zap className="w-5 h-5" />;
      default: return <CircleDollarSign className="w-5 h-5" />;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Por favor ingresa un monto válido mayor a cero.');
      return;
    }

    if (!category) {
      setError('Por favor selecciona una categoría.');
      return;
    }

    if (!description.trim()) {
      setError('Por favor ingresa una descripción.');
      return;
    }

    if (!paymentMethod) {
      setError('Por favor selecciona un medio de pago.');
      return;
    }

    const selectedCat = CATEGORIES.find(c => c.id === category);
    
    onSave({
      amount: numAmount,
      category: category,
      icon: selectedCat?.icon || 'CircleDollarSign',
      description: description,
      type: 'income',
      paymentMethod: paymentMethod,
      observations: observations
    });

    setIsSuccess(true);
    setTimeout(() => {
      onBack();
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <header className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 pr-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">Regresar</span>
        </button>
        <div className="text-right">
          <h2 className="text-xl font-display font-bold text-white tracking-tight">Registrar Nuevo Ingreso</h2>
          <p className="text-[10px] text-brand-purple uppercase font-bold tracking-widest">Actualización de balance</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-8 space-y-8">
          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">💰 Valor del ingreso (COP)</label>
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
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-6 pl-12 pr-6 text-4xl font-display font-bold text-white focus:border-brand-purple/50 focus:bg-brand-purple/5 outline-none transition-all placeholder:text-slate-800"
                autoFocus
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Description */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">📝 Descripción</label>
              <input 
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Salario, Freelance..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-brand-purple/50 outline-none transition-all placeholder:text-slate-700"
              />
            </div>

            {/* Date Selector */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">📅 Fecha del ingreso</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-sm text-white focus:border-brand-purple/50 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">📂 Categoría</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all h-24",
                    category === cat.id 
                      ? "bg-brand-purple/10 border-brand-purple text-brand-purple shadow-lg shadow-brand-purple/10" 
                      : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300"
                  )}
                >
                  {getIcon(cat.icon)}
                  <span className="text-[10px] font-bold text-center leading-tight uppercase tracking-wider">{cat.label.split(' ')[1]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">🏦 Medio de pago</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-xl border transition-all",
                    paymentMethod === method.id 
                      ? "bg-brand-purple/10 border-brand-purple text-brand-purple" 
                      : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    paymentMethod === method.id ? "bg-brand-purple/20" : "bg-white/5"
                  )}>
                    {method.id === 'Efectivo' && <Banknote className="w-4 h-4" />}
                    {method.id === 'Cuenta bancaria' && <CreditCard className="w-4 h-4" />}
                    {method.id === 'Nequi' && <Wallet className="w-4 h-4" />}
                    {method.id === 'Daviplata' && <Wallet className="w-4 h-4" />}
                    {method.id === 'Tarjeta' && <CreditCard className="w-4 h-4" />}
                    {method.id === 'Otro' && <Zap className="w-4 h-4" />}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{method.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Observations */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">📝 Observaciones (opcional)</label>
            <textarea 
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Detalles adicionales..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-brand-purple/50 outline-none transition-all placeholder:text-slate-700 min-h-[100px] resize-none"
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

        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            type="button"
            onClick={onBack}
            className="flex-1 py-6 rounded-2xl font-display font-bold text-xl bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 transition-all"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            disabled={isSuccess}
            className={cn(
              "flex-[2] py-6 rounded-2xl font-display font-bold text-xl flex items-center justify-center gap-3 transition-all active:scale-[0.98]",
              isSuccess 
                ? "bg-green-500 text-black shadow-lg shadow-green-500/20" 
                : "bg-brand-purple text-white shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/40 hover:scale-[1.02]"
            )}
          >
            {isSuccess ? (
              <>
                <CheckCircle2 className="w-6 h-6" />
                <span>Ingreso Registrado</span>
              </>
            ) : (
              <>
                <Save className="w-6 h-6" />
                <span>Guardar Ingreso</span>
              </>
            )}
          </button>
        </div>
      </form>
      
      {/* Success Message Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <div className="glass-card p-12 text-center space-y-4 max-w-sm border-brand-purple/30">
              <div className="w-20 h-20 rounded-full bg-brand-purple/20 border border-brand-purple/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-brand-purple" />
              </div>
              <h3 className="text-2xl font-display font-bold text-white">¡Éxito!</h3>
              <p className="text-slate-400">✅ Ingreso registrado correctamente.</p>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-6">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2 }}
                  className="h-full bg-brand-purple"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
