const now = new Date()
const year = now.getFullYear()
const month = String(now.getMonth() + 1).padStart(2, '0')

const day = (d) => `${year}-${month}-${String(d).padStart(2, '0')}`

/**
 * Sample transactions matching the blueprint schema (INR amounts)
 * for Phase 2 UI development before backend integration.
 */
export const SAMPLE_TRANSACTIONS = [
  {
    id: 'tx-1',
    title: 'Monthly Salary',
    amount: 65000,
    type: 'income',
    category: 'Salary',
    description: 'December salary credit',
    date: day(1),
  },
  {
    id: 'tx-2',
    title: 'Freelance UI Project',
    amount: 12000,
    type: 'income',
    category: 'Freelance',
    description: 'Landing page design payment',
    date: day(5),
  },
  {
    id: 'tx-3',
    title: 'Grocery & Vegetables',
    amount: 3450,
    type: 'expense',
    category: 'Food',
    description: 'Weekly groceries and essentials',
    date: day(7),
  },
  {
    id: 'tx-4',
    title: 'Electricity & Wi-Fi Bill',
    amount: 2800,
    type: 'expense',
    category: 'Bills',
    description: 'Monthly utility bills',
    date: day(10),
  },
  {
    id: 'tx-5',
    title: 'Metro & Cab Commute',
    amount: 1650,
    type: 'expense',
    category: 'Transport',
    description: 'Daily commute expenses',
    date: day(12),
  },
  {
    id: 'tx-6',
    title: 'Online Course Subscription',
    amount: 1999,
    type: 'expense',
    category: 'Education',
    description: 'Full-stack learning resources',
    date: day(15),
  },
]
