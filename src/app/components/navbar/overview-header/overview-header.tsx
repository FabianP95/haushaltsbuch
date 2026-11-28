import styles from './overview-header.module.scss';
import { formatCurrency } from '@/utils/currency';
import { formatPercentChange } from '@/utils/chart-data';

/**
 * Picks the color class for a change: green for plus, red for minus, grey for 0 or not comparable.
 * @param change - Change ratio or `null`
 * @returns The CSS module class name
 */
function getChangeClass(change: number | null): string {
    if (change === null || change === 0) return styles.changeNeutral;
    return change > 0 ? styles.changePositive : styles.changeNegative;
}

/**
 * Small line below a key figure with the percent change to the previous period.
 * @param props - The change to show
 * @returns The change line
 */
function ChangeLine({ change }: { change: number | null }) {
    return (
        <span className={`${styles.change} ${getChangeClass(change)}`}>{formatPercentChange(change)}</span>
    );
}

/**
 * Header showing the number of transactions and the balance, income and expense totals
 * with their change to the previous month or year.
 * @param props - Transaction count, the summed amounts and their changes
 * @returns The overview header
 */
export function OverviewHeader({
    totalTransactions,
    totalExpenseSum,
    totalIncomeSum,
    currentBalance,
    balanceChange,
    incomeChange,
    expenseChange, }:
    {
        totalTransactions: number;
        totalExpenseSum: number;
        totalIncomeSum: number;
        currentBalance: number;
        balanceChange: number | null;
        incomeChange: number | null;
        expenseChange: number | null;
    }) {

    return (
        <header className={styles.header}>
            <div className={styles.heading}>
                <h2 className={styles.title}>Übersicht</h2>
                <p className={styles.subtitle}>
                    {totalTransactions}{' '}
                    {totalTransactions === 1 ? 'Umsatz' : 'Umsätze'} gefunden
                </p>
            </div>
            <div className={`${styles.totalBadge} ${currentBalance < 0 ? styles.negativeContainer : styles.positiveContainer}`}>
                <span className={styles.totalLabel}>Gesamt</span>
                <span
                    className={`${styles.totalAmount} ${currentBalance < 0 ? styles.negative : styles.positive}`}
                >
                    {formatCurrency(currentBalance)}
                </span>
                <ChangeLine change={balanceChange} />
            </div>
            <div className={`${styles.totalBadge} ${styles.incomeContainer}`}>
                <span className={styles.totalLabelIncome}>Einnahmen</span>
                <span className={styles.totalAmountIncome}>{formatCurrency(totalIncomeSum)}</span>
                <ChangeLine change={incomeChange} />
            </div>
            <div className={`${styles.totalBadge} ${styles.expenseContainer}`}>
                <span className={styles.totalLabelExpense}>Ausgaben</span>
                <span className={styles.totalAmountExpense}>{formatCurrency(totalExpenseSum)}</span>
                <ChangeLine change={expenseChange} />
            </div>
        </header>);
}
