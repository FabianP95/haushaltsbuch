import type { ReactNode } from 'react';

export type TransactionType = 'Ausgabe' | 'Einnahme';

export type RecurrenceInterval = 'monatlich' | 'jeden zweiten Monat' | 'quartalsweise' | 'jährlich';


export type NewTransaction = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;


export type NewCategory = Omit<Category, 'id'>;


export type TransactionSortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';


export type BudgetStatus = 'ok' | 'warning' | 'exceeded';

export interface Data {
    categories?: Category[];
    transactions?: Transaction[];
}

export interface Category {
    id: string;
    name: string;
    color: string;
    monthlyBudget?: number;
}

export interface Transaction {
    id: string;
    type: TransactionType;
    amount: number;
    categoryId: string;
    description?: string;
    date: string;



    isRecurring: boolean;
    recurrenceInterval?: RecurrenceInterval;
    recurrenceEndDate?: string;
    recurrenceParentId?: string;

    createdAt: string;
    updatedAt: string;
}

export interface TransactionFilter {
    from?: string;
    to?: string;
    categoryId?: string;
    type?: TransactionType;
}

export interface ForecastEntry {
    month: string;
    categoryId?: string;
    expectedIncome: number;
    expectedExpense: number;
    basis: 'wiederkehrend' | 'vergangener Durchschnitt' | 'Zusammengefasst';
}

export interface Categories {
    title: string
    category?: string
}

export interface Dates {
    title: string
    year?: number
    month?: string
}

export interface FinanceSummary {
    totalTransactions: number;
    totalExpenseSum: number;
    totalIncomeSum: number;
    currentBalance: number;
}

export interface ExpenseOverviewProps {
    categories?: Category[];
    transactions?: Transaction[];
    selectedCategoryId: string;
    selectedPeriod: SelectedPeriod;
    onSelectCategory: (id: string) => void;
    onEditTransaction: (transaction: Transaction) => void;
    onDeleteTransaction: (transaction: Transaction) => void;
    onAddToCategory: (categoryId: string) => void;
    onUpdateCategory: (category: Category) => void;
}


export interface TransactionItemProps {
    transaction: Transaction;
    categoryMap: Map<string, Category>;
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
}

export interface CategoryGroup {
    category: Category;
    transactions: Transaction[];
    totalAmount: number;
    budgetUsage: BudgetUsage | null;
}

export interface BudgetUsage {
    spent: number;
    limit: number;
    percent: number;
    status: BudgetStatus;
}

export interface SortOptionItem {
    value: TransactionSortOption;
    label: string;
}

export interface CategoryManagerProps {
    categories: Category[];
    transactions: Transaction[];
    onCreate: (category: NewCategory) => void;
    onUpdate: (category: Category) => void;
    onDelete: (categoryId: string, targetCategoryId: string | null) => void;
}

export interface CategoryFilterBarProps {
    categories: Category[];
    selectedCategoryId: string;
    onSelectCategory: (id: string) => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    sortOption: TransactionSortOption;
    onSortChange: (option: TransactionSortOption) => void;
}

export interface CategoryGroupCardProps {
    group: CategoryGroup;
    categoryMap: Map<string, Category>;
    onEditTransaction: (transaction: Transaction) => void;
    onDeleteTransaction: (transaction: Transaction) => void;
    onAddToCategory: (categoryId: string) => void;
    onUpdateCategory: (category: Category) => void;
}


export interface FormPreset {
    version: number;
    editingTransaction: Transaction | null;
    categoryId?: string;
}


export interface AddEntryProps {
    categories: Category[];
    editingTransaction: Transaction | null;
    presetCategoryId?: string;
    onAdd: (transaction: NewTransaction) => void;
    onUpdate: (transaction: Transaction) => void;
    onCancel: () => void;
    // open state lives in the parent, so it survives the remount via `key`
    isOpen: boolean;
    onToggle: () => void;
}



export interface SelectedPeriod {
    year: number;
    month: number | null;
}


export interface SideDateOption {
    value: number | null;
    label: string;
}

export interface SideDateProps {
    title: string;
    options: SideDateOption[];
    selectedValue: number | null;
    onSelect: (value: number | null) => void;
}


export interface SidebarProps {
    years: number[];
    selectedPeriod: SelectedPeriod;
    onSelectPeriod: (period: SelectedPeriod) => void;
    // collapsed state only takes effect on tablets, on desktop the sidebar always stays open
    isCollapsed: boolean;
    onToggleCollapse: () => void;
}





export type MainView = 'list' | 'charts';


export interface MainViewOption {
    value: MainView;
    label: string;
    icon: string;
}


export interface NavbarProps extends FinanceSummary {
    // changes to the monthly year average (month view) or the previous year (year view), `null` if not comparable
    balanceChange: number | null;
    incomeChange: number | null;
    expenseChange: number | null;
    // readable description of what the changes compare with, e.g. "ggü. Monatsdurchschnitt 2026"
    comparisonLabel: string;
    activeView: MainView;
    onSelectView: (view: MainView) => void;
}


export type ChartType = 'bar' | 'pie' | 'sankey';


export interface ChartTypeOption {
    value: ChartType;
    label: string;
}


export interface ChartSwitcherProps {
    activeChart: ChartType;
    onSelectChart: (chart: ChartType) => void;
}


export interface MonthlyTotal {
    month: number;
    label: string;
    income: number;
    expense: number;
}


export interface CategoryTotal {
    categoryId: string;
    name: string;
    color: string;
    amount: number;
    ratio: number;
    // change to the monthly year average or the previous year, `null` if there is no comparison amount
    change?: number | null;
}


export interface MoneyFlowNode {
    name: string;
    color: string;
}


export interface MoneyFlowLink {
    source: number;
    target: number;
    value: number;
}


export interface MoneyFlowData {
    nodes: MoneyFlowNode[];
    links: MoneyFlowLink[];
}


export interface ChartsProps {
    categories: Category[];
    transactions: Transaction[];
    selectedPeriod: SelectedPeriod;
    selectedCategoryId: string;
    onSelectCategory: (categoryId: string) => void;
}


export interface ChartCardProps {
    title: string;
    isEmpty: boolean;
    emptyMessage: string;
    children: ReactNode;
}


// average income and expenses per month of one year, drawn as reference lines
export interface YearAverages {
    income: number;
    expense: number;
}


export interface MonthlyBarChartProps {
    data: MonthlyTotal[];
    averages: YearAverages;
}


export interface CategoryPieChartProps {
    data: CategoryTotal[];
    total: number;
    // what the percent changes compare with, e.g. "ggü. Monatsdurchschnitt 2026"
    comparisonLabel: string;
    onSelectCategory: (categoryId: string) => void;
}


export interface CategoryLegendProps {
    data: CategoryTotal[];
    comparisonLabel: string;
    onSelectCategory: (categoryId: string) => void;
}


export interface MoneyFlowSankeyProps {
    data: MoneyFlowData;
}
