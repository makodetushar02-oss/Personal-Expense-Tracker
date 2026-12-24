import { getLocalDateString, getLocalMonthString } from '../utils/dateUtils'

/**
 * Isolated Demo / Preview Mode flag.
 * Set to false (or VITE_DEMO_MODE=false) when running exclusively against the live backend.
 */
export const DEMO_MODE_AVAILABLE =
  import.meta.env?.VITE_DEMO_MODE !== 'false'

export const DEMO_USER = {
  id: 'demo-user-01',
  name: 'Aarav Sharma',
  email: 'aarav.demo@expensetracker.in',
  isDemo: true,
}

function shiftMonthDate(monthsAgo, dayOfMonth) {
  const base = new Date()
  const target = new Date(base.getFullYear(), base.getMonth() - monthsAgo, dayOfMonth)
  return getLocalDateString(target)
}

/**
 * Generates realistic multi-month sample transactions in INR (₹)
 * relative to the current calendar month so Dashboard, Analytics,
 * Budgets, and Transactions render meaningful data immediately.
 */
export function createDemoTransactions() {
  return [
    {
      id: 'demo-tx-1',
      title: 'Monthly Tech Salary',
      amount: 85000,
      type: 'income',
      category: 'Salary',
      description: 'Primary monthly payroll deposit',
      date: shiftMonthDate(0, 1),
    },
    {
      id: 'demo-tx-2',
      title: 'Apartment Rent',
      amount: 22000,
      type: 'expense',
      category: 'Bills',
      description: 'Monthly housing & maintenance',
      date: shiftMonthDate(0, 3),
    },
    {
      id: 'demo-tx-3',
      title: 'Freelance Design Sprint',
      amount: 18500,
      type: 'income',
      category: 'Freelance',
      description: 'Mobile dashboard UI prototype',
      date: shiftMonthDate(0, 5),
    },
    {
      id: 'demo-tx-4',
      title: 'Fresh Groceries & Pantry',
      amount: 4650,
      type: 'expense',
      category: 'Food',
      description: 'Weekly organic vegetables & staples',
      date: shiftMonthDate(0, 7),
    },
    {
      id: 'demo-tx-5',
      title: 'Fiber Internet & Electricity',
      amount: 3150,
      type: 'expense',
      category: 'Bills',
      description: 'Utility & high-speed broadband',
      date: shiftMonthDate(0, 9),
    },
    {
      id: 'demo-tx-6',
      title: 'Metro Pass & Airport Cab',
      amount: 2450,
      type: 'expense',
      category: 'Transport',
      description: 'Monthly transit & client visit',
      date: shiftMonthDate(0, 11),
    },
    {
      id: 'demo-tx-7',
      title: 'Weekend Dinner & Coffee',
      amount: 3800,
      type: 'expense',
      category: 'Food',
      description: 'Dinner with friends in Indiranagar',
      date: shiftMonthDate(0, 13),
    },
    {
      id: 'demo-tx-8',
      title: 'Running Shoes & Jacket',
      amount: 5400,
      type: 'expense',
      category: 'Shopping',
      description: 'Seasonal activewear refresh',
      date: shiftMonthDate(0, 15),
    },
    {
      id: 'demo-tx-9',
      title: 'Cloud Architecture Course',
      amount: 2999,
      type: 'expense',
      category: 'Education',
      description: 'Annual developer certification prep',
      date: shiftMonthDate(0, 17),
    },
    {
      id: 'demo-tx-10',
      title: 'Dental Checkup & Vitamins',
      amount: 1850,
      type: 'expense',
      category: 'Healthcare',
      description: 'Routine clinic visit',
      date: shiftMonthDate(0, 19),
    },
    // Previous month entries for multi-month Analytics & Reports
    {
      id: 'demo-tx-11',
      title: 'Monthly Tech Salary',
      amount: 85000,
      type: 'income',
      category: 'Salary',
      description: 'Previous month payroll deposit',
      date: shiftMonthDate(1, 1),
    },
    {
      id: 'demo-tx-12',
      title: 'Apartment Rent',
      amount: 22000,
      type: 'expense',
      category: 'Bills',
      description: 'Monthly housing rent',
      date: shiftMonthDate(1, 3),
    },
    {
      id: 'demo-tx-13',
      title: 'Groceries & Dining',
      amount: 7200,
      type: 'expense',
      category: 'Food',
      description: 'Monthly food expenses',
      date: shiftMonthDate(1, 12),
    },
    {
      id: 'demo-tx-14',
      title: 'Concert & Streaming Passes',
      amount: 3400,
      type: 'expense',
      category: 'Entertainment',
      description: 'Live show & OTT subscriptions',
      date: shiftMonthDate(1, 18),
    },
    // Two months ago entries
    {
      id: 'demo-tx-15',
      title: 'Monthly Tech Salary',
      amount: 82000,
      type: 'income',
      category: 'Salary',
      description: 'Payroll credit',
      date: shiftMonthDate(2, 1),
    },
    {
      id: 'demo-tx-16',
      title: 'Consulting Retainer',
      amount: 14000,
      type: 'income',
      category: 'Business',
      description: 'Product strategy advisory',
      date: shiftMonthDate(2, 10),
    },
    {
      id: 'demo-tx-17',
      title: 'Apartment Rent & Utilities',
      amount: 24900,
      type: 'expense',
      category: 'Bills',
      description: 'Rent + electricity',
      date: shiftMonthDate(2, 4),
    },
    {
      id: 'demo-tx-18',
      title: 'Electronics & Accessories',
      amount: 8900,
      type: 'expense',
      category: 'Shopping',
      description: 'USB-C hub & desk lamp',
      date: shiftMonthDate(2, 16),
    },
  ]
}

/**
 * Generates sample monthly budgets for any selected YYYY-MM month.
 */
export function createDemoBudgets(month = getLocalMonthString()) {
  return [
    {
      id: `demo-budget-${month}-overall`,
      month,
      category: 'Overall',
      limit: 65000,
    },
    {
      id: `demo-budget-${month}-food`,
      month,
      category: 'Food',
      limit: 12000,
    },
    {
      id: `demo-budget-${month}-bills`,
      month,
      category: 'Bills',
      limit: 32000,
    },
    {
      id: `demo-budget-${month}-shopping`,
      month,
      category: 'Shopping',
      limit: 6000,
    },
    {
      id: `demo-budget-${month}-transport`,
      month,
      category: 'Transport',
      limit: 4000,
    },
  ]
}

/**
 * Generates sample recurring rules including active, paused, and due items.
 */
export function createDemoRecurringRules() {
  const today = getLocalDateString()
  return [
    {
      id: 'demo-rec-1',
      title: 'Monthly Tech Salary',
      amount: 85000,
      type: 'income',
      category: 'Salary',
      frequency: 'monthly',
      nextRunDate: shiftMonthDate(-1, 1),
      description: 'Automated payroll deposit',
      isActive: true,
    },
    {
      id: 'demo-rec-2',
      title: 'Apartment Rent',
      amount: 22000,
      type: 'expense',
      category: 'Bills',
      frequency: 'monthly',
      nextRunDate: shiftMonthDate(-1, 3),
      description: 'Standing transfer to landlord',
      isActive: true,
    },
    {
      id: 'demo-rec-3',
      title: 'Cloud Storage & OTT Bundle',
      amount: 649,
      type: 'expense',
      category: 'Entertainment',
      frequency: 'monthly',
      nextRunDate: today,
      description: 'Due today — click Run Due Now to record',
      isActive: true,
    },
    {
      id: 'demo-rec-4',
      title: 'Gym Membership',
      amount: 1800,
      type: 'expense',
      category: 'Healthcare',
      frequency: 'monthly',
      nextRunDate: shiftMonthDate(-1, 15),
      description: 'Paused during travel',
      isActive: false,
    },
  ]
}

/**
 * Advances a YYYY-MM-DD date string by the specified recurring frequency.
 */
export function advanceDemoRunDate(dateStr, frequency) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  if (frequency === 'daily') dt.setDate(dt.getDate() + 1)
  else if (frequency === 'weekly') dt.setDate(dt.getDate() + 7)
  else if (frequency === 'yearly') dt.setFullYear(dt.getFullYear() + 1)
  else dt.setMonth(dt.getMonth() + 1)
  return getLocalDateString(dt)
}
