/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'movements' | 'detail' | 'register' | 'register-income';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string;
  icon: string;
  description?: string;
  type: TransactionType;
  paymentMethod?: string;
  observations?: string;
}

export interface Expense extends Transaction {
  type: 'expense';
}

export interface Income extends Transaction {
  type: 'income';
}

export interface DailySpending {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  totalIncome: number;
  availableBalance: number;
  spentPercentage: number;
}
