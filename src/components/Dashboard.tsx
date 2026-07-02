import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Clapperboard, 
  CircleDollarSign as CircleDollarIcon,
  TrendingDown,
  ArrowUpRight,
  Plus,
  Settings,
  Edit2,
  Check
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatCurrency, cn } from '@/src/lib/utils';
import type { Transaction, BudgetSummary, DailySpending } from '@/src/types';

interface DashboardProps {
  summary: BudgetSummary;
  expenses: Transaction[];
  dailySpending: DailySpending[];
  onRegister: () => void;
  onRegisterIncome: () => void;
  onSeeAll: () => void;
  onSelectExpense: (id: string) => void;
  onUpdateBudget: (newBudget: number) => void;
}

const getIcon = (iconName: string, type?: string) => {
  const colorClass = type === 'income' ? 'text-green-400' : 'text-brand-teal';
  switch (iconName) {
    case 'Utensils': return <Utensils className={`w-4 h-4 ${colorClass}`} />;
    case 'Bus': return <Bus className={`w-4 h-4 ${colorClass}`} />;
    case 'Lightbulb': return <Lightbulb className={`w-4 h-4 ${colorClass}`} />;
    case 'ShoppingBag': return <ShoppingBag className={`w-4 h-4 ${colorClass}`} />;
    case 'Clapperboard': return <Clapperboard className={`w-4 h-4 ${colorClass}`} />;
    case 'Briefcase': return <Settings className={`w-4 h-4 ${colorClass}`} />;
    case 'TrendingUp': return <TrendingDown className={`w-4 h-4 ${colorClass}`} />;
    default: return <CircleDollarIcon className={`w-4 h-4 ${colorClass}`} />;
  }
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0d1919] p-3 border border-brand-teal/20 rounded-lg shadow-xl backdrop-blur-md">
        <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">Día {payload[0].payload.day}</p>
        <p className="text-sm font-bold text-white">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard({ summary, expenses, dailySpending, onRegister, onRegisterIncome, onSeeAll, onSelectExpense, onUpdateBudget }: DashboardProps) {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(summary.monthlyBudget.toString());

  const handleUpdateBudget = () => {
    const val = parseFloat(tempBudget.replace(/[^0-9]/g, ''));
    if (!isNaN(val) && val > 0) {
      onUpdateBudget(val);
      setIsEditingBudget(false);
    }
  };

  const isPositive = summary.availableBalance >= 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-12 pb-12"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold text-brand-teal/90 bg-brand-teal/10 px-2 py-0.5 rounded uppercase tracking-widest">Active Month</span>
            <div className="w-1 h-1 rounded-full bg-slate-800" />
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-[0.2em]">KPI overview • July 2026 Analysis</p>
          </div>
          <h2 className="text-4xl font-display font-bold text-white tracking-tight">Dashboard Presupuestario</h2>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={onRegisterIncome}
            className="group flex items-center gap-2 bg-brand-purple text-white px-5 py-2.5 rounded-xl font-display font-bold text-sm hover:bg-brand-purple/90 active:scale-[0.98] transition-all shadow-lg shadow-brand-purple/20 border border-white/10"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span>Nuevo ingreso</span>
          </button>
          <button 
            onClick={onRegister}
            className="group flex items-center gap-2 bg-brand-teal text-black px-5 py-2.5 rounded-xl font-display font-bold text-sm hover:bg-brand-teal/90 active:scale-[0.98] transition-all shadow-lg shadow-brand-teal/20 border border-black/5"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span>Nuevo gasto</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-teal/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-brand-teal/10 transition-all" />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-teal/10 border border-brand-teal/20 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-brand-teal" />
            </div>
            <div>
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">Tasa de Gasto</h4>
              <p className="text-2xl font-display font-bold text-white">{summary.spentPercentage.toFixed(1)}%</p>
            </div>
            <div className="ml-auto text-right">
              <span className={cn(
                "text-[10px] font-bold px-2 py-1 rounded",
                summary.spentPercentage > 80 ? "text-red-400 bg-red-400/10" : "text-green-400 bg-green-400/10"
              )}>
                {summary.spentPercentage > 80 ? 'Critical' : 'Healthy'}
              </span>
            </div>
          </div>
          <div className="h-20 w-full mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={dailySpending.slice(-15)}>
                 <Bar dataKey="amount">
                   {dailySpending.map((_, i) => (
                     <Cell key={i} fill={i % 2 === 0 ? '#2dd4bf' : '#115e59'} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
           <div className="flex flex-col h-full justify-between">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-4">Resumen Financiero</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-end border-b border-white/5 pb-2">
                    <p className="text-sm text-slate-400">Presupuesto</p>
                    {isEditingBudget ? (
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          value={tempBudget}
                          onChange={(e) => setTempBudget(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-24 bg-white/5 border border-brand-teal/30 rounded px-2 py-0.5 text-xs text-white outline-none focus:border-brand-teal"
                          autoFocus
                          onBlur={handleUpdateBudget}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdateBudget()}
                        />
                        <button onClick={handleUpdateBudget} className="p-1 text-brand-teal hover:bg-brand-teal/10 rounded">
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 group/edit cursor-pointer" onClick={() => {
                        setTempBudget(summary.monthlyBudget.toString());
                        setIsEditingBudget(true);
                      }}>
                        <p className="font-display font-bold text-white">{formatCurrency(summary.monthlyBudget)}</p>
                        <Edit2 className="w-3 h-3 text-slate-600 group-hover/edit:text-brand-teal transition-colors" />
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-end border-b border-white/5 pb-2">
                    <p className="text-sm text-slate-400">Total Ingresos</p>
                    <p className="font-display font-bold text-green-400">{formatCurrency(summary.totalIncome)}</p>
                  </div>
                  <div className="flex justify-between items-end border-b border-white/5 pb-2">
                    <p className="text-sm text-slate-400">Total Gastado</p>
                    <p className="font-display font-bold text-brand-gold">{formatCurrency(summary.totalSpent)}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <p className="text-sm text-slate-400">Disponible</p>
                    <p className={cn(
                      "font-display font-bold transition-colors",
                      isPositive ? "text-brand-teal" : "text-red-500"
                    )}>
                      {formatCurrency(summary.availableBalance)}
                    </p>
                  </div>
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-8">
        <section className="space-y-8">
          {expenses.length === 0 ? (
            <div className="glass-card p-12 flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-brand-teal/5 border border-brand-teal/10 flex items-center justify-center">
                <BarChart className="w-10 h-10 text-slate-700" />
              </div>
              <div>
                <h3 className="text-2xl font-display font-bold text-white mb-2">Aún no hay gastos este mes</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Registra el primero y empieza a ver en qué se va la plata</p>
              </div>
              <button 
                onClick={onRegister}
                className="bg-brand-teal text-black px-8 py-3 rounded-xl font-display font-bold hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Registrar tu primer gasto
              </button>
            </div>
          ) : (
            <div className="glass-card p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="font-display font-bold text-lg text-white">Análisis de Comportamiento</h3>
                  <p className="text-xs text-slate-500">Historial de gastos diarios registrados</p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySpending} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }}
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(45, 212, 191, 0.05)' }} />
                    <Bar dataKey="amount" radius={[2, 2, 0, 0]} barSize={32}>
                      {dailySpending.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.amount > 100000 ? '#F97316' : '#2dd4bf'} 
                          fillOpacity={0.8}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <div className={cn(
            "glass-card p-6 border-l-4 transition-all",
            isPositive ? "bg-brand-teal/5 border-l-brand-teal" : "bg-red-500/5 border-l-red-500"
          )}>
            <div className="flex items-center gap-3 mb-4 text-brand-teal">
              <Settings className={cn("w-4 h-4", !isPositive && "text-red-400")} />
              <h4 className="text-[10px] uppercase tracking-widest font-bold">Estado de Cuenta</h4>
            </div>
            <h3 className="text-xl font-display font-bold text-white leading-tight mb-2">
              Balance General de Gastos Julio 2026
            </h3>
            <div className="flex items-center gap-2 mb-6">
              <span className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                isPositive ? "text-brand-teal bg-brand-teal/10" : "text-red-400 bg-red-400/10"
              )}>
                {isPositive ? "Balance positivo" : "Balance negativo"}
              </span>
              <p className="text-[10px] text-slate-500 font-medium">Actualizado en tiempo real</p>
            </div>
            
            <button className="group w-full bg-white/5 border border-white/10 py-3 rounded-xl text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:bg-white/10 hover:text-white flex items-center justify-center gap-2 transition-all">
              Explorar Detalles 
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-brand-teal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </button>
          </div>

          <div className="glass-card overflow-hidden h-fit">
            <div className="p-4 border-b border-white/5 flex items-center justify-between">
               <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Actividad Reciente</h4>
               <button onClick={onSeeAll} className="p-1 hover:bg-white/10 rounded">
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
               </button>
            </div>
            <div className="p-2 space-y-1">
              {expenses.slice(0, 5).map((expense) => (
                  <button 
                    key={expense.id} 
                    onClick={() => onSelectExpense(expense.id)}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-opacity-10 transition-all",
                        expense.type === 'income' ? "group-hover:border-green-400/30 group-hover:bg-green-400" : "group-hover:border-brand-teal/30 group-hover:bg-brand-teal"
                      )}>
                        {getIcon(expense.icon, expense.type)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white leading-none mb-1">{expense.category}</p>
                        <p className="text-[9px] text-slate-500 font-medium">{expense.date} • {expense.type === 'income' ? 'Ingreso' : 'Egreso'}</p>
                      </div>
                    </div>
                    <p className={cn(
                      "text-xs font-display font-bold",
                      expense.type === 'income' ? "text-green-400" : "text-white"
                    )}>
                      {expense.type === 'income' ? '+' : '-'}{formatCurrency(expense.amount)}
                    </p>
                  </button>
              ))}
              {expenses.length > 5 && (
                <button 
                  onClick={onSeeAll}
                  className="w-full py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
                >
                  Ver todos los movimientos
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

