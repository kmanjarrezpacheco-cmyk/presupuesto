import { useState, useMemo, useEffect } from 'react';
import { 
  Wallet, 
  Plus,
  Minus,
  Filter,
  Layers,
  Settings,
  Search,
  Moon,
  ChevronDown,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Transaction, DailySpending, BudgetSummary, View } from '@/src/types';

// Components
import Dashboard from '@/src/components/Dashboard';
import Movements from '@/src/components/Movements';
import Detail from '@/src/components/Detail';
import RegisterExpense from '@/src/components/RegisterExpense';
import RegisterIncome from '@/src/components/RegisterIncome';
import AssistantDrawer from '@/src/components/AssistantDrawer';

// Mock Data
const INITIAL_SUMMARY: BudgetSummary = {
  monthlyBudget: 3500000,
  totalSpent: 0,
  totalIncome: 0,
  availableBalance: 0,
  spentPercentage: 0,
};

const INITIAL_TRANSACTIONS: Transaction[] = [];

const INITIAL_DAILY_SPENDING: DailySpending[] = [
  { day: 25, amount: 85000 },
  { day: 26, amount: 120000 },
  { day: 27, amount: 45000 },
  { day: 28, amount: 35000 },
  { day: 29, amount: 75000 },
  { day: 30, amount: 185000 },
  { day: 1, amount: 12000 },
  { day: 2, amount: 45000 },
];

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState(INITIAL_SUMMARY.monthlyBudget);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [userName] = useState('Karen');

  const summary = useMemo(() => {
    const totalSpent = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const availableBalance = monthlyBudget + totalIncome - totalSpent;

    return {
      monthlyBudget,
      totalSpent,
      totalIncome,
      availableBalance,
      spentPercentage: (totalSpent / (monthlyBudget + totalIncome)) * 100,
    };
  }, [transactions, monthlyBudget]);

  const dailySpending = useMemo(() => {
    return INITIAL_DAILY_SPENDING;
  }, []);

  const handleSaveTransaction = (newTx: Omit<Transaction, 'id' | 'date'>) => {
    const tx: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
    };
    setTransactions([tx, ...transactions]);
    setView('dashboard');
  };

  const selectedTransaction = useMemo(() => 
    transactions.find(t => t.id === selectedTransactionId), 
  [transactions, selectedTransactionId]);

  return (
    <div className="min-h-screen pb-12">
      {/* Top Navigation Bar */}
      <nav className="h-16 flex items-center px-6 justify-between bg-black/20 backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setView('dashboard')}
            className="flex items-center gap-2 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-teal flex items-center justify-center neon-glow">
              <Wallet className="text-black w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-sm leading-tight text-white uppercase tracking-tighter">
                Control <span className="text-brand-teal">AI</span>
              </h1>
              <p className="text-[8px] text-slate-500 uppercase font-bold tracking-widest leading-none">Budget Platform</p>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-2">
            <button className="p-2 rounded-lg bg-brand-teal/10 border border-brand-teal/20 text-brand-teal">
              <Layers className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400">
              <Plus className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400">
              <Minus className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button className="p-2 rounded-lg bg-brand-teal/5 text-brand-teal flex items-center gap-2 px-3">
              <Filter className="w-4 h-4" />
              <span className="text-[10px] font-bold">5</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-2 bg-brand-teal/10 border border-brand-teal/20 text-brand-teal px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-teal/20 transition-all group"
          >
            <Sparkles className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            Asistente AI
          </button>
          <button 
            onClick={() => setView('register-income')}
            className="hidden sm:flex items-center gap-2 bg-brand-purple/10 border border-brand-purple/20 text-brand-purple px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-purple/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo Ingreso
          </button>
          <button 
            onClick={() => setView('register')}
            className="hidden sm:flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/20 text-brand-gold px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-gold/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuevo Gasto
          </button>
          <div className="flex items-center gap-2 px-2 border-l border-white/10 ml-2">
            <button className="p-2 text-slate-400 hover:text-white"><Moon className="w-4 h-4" /></button>
            <button className="p-2 text-slate-400 hover:text-white"><Search className="w-4 h-4" /></button>
            <div className="flex items-center gap-2 ml-2 pl-4 border-l border-white/10">
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/20 overflow-hidden">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-6 mt-8">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <Dashboard 
              summary={summary}
              expenses={transactions}
              dailySpending={dailySpending}
              onRegister={() => setView('register')}
              onRegisterIncome={() => setView('register-income')}
              onSeeAll={() => setView('movements')}
              onSelectExpense={(id) => {
                setSelectedTransactionId(id);
                setView('detail');
              }}
              onUpdateBudget={setMonthlyBudget}
            />
          )}

          {view === 'movements' && (
            <Movements 
              expenses={transactions}
              onBack={() => setView('dashboard')}
              onRegister={() => setView('register')}
              onSelectExpense={(id) => {
                setSelectedTransactionId(id);
                setView('detail');
              }}
            />
          )}

          {view === 'detail' && (
            <Detail 
              expense={selectedTransaction}
              onBack={() => setView('movements')}
            />
          )}

          {view === 'register' && (
            <RegisterExpense 
              onBack={() => setView('dashboard')}
              onSave={handleSaveTransaction}
            />
          )}

          {view === 'register-income' && (
            <RegisterIncome 
              onBack={() => setView('dashboard')}
              onSave={handleSaveTransaction}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Chat-like search bar (only on dashboard and movements) */}
      {(view === 'dashboard' || view === 'movements') && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 z-20">
          <button 
            onClick={() => setIsAssistantOpen(true)}
            className="w-full glass-card p-4 flex items-center gap-4 bg-black/40 backdrop-blur-xl border-white/10 shadow-2xl hover:bg-black/50 transition-all text-left"
          >
            <div className="p-2 rounded-xl bg-brand-teal/20 text-brand-teal neon-glow">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-white mb-0.5">Asistente Financiero AI</p>
              <p className="text-[10px] text-slate-500 font-medium">"Gasté 50.000 en supermercado hoy"</p>
            </div>
            <div className="bg-brand-teal text-black px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-brand-teal/20">
              Hablar
            </div>
          </button>
        </div>
      )}

      <AssistantDrawer 
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onRegisterExpense={handleSaveTransaction}
        userName={userName}
        balance={summary.availableBalance}
      />
    </div>
  );
}

