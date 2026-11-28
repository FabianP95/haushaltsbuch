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
 * Small line below a key figure with the percent change to the comparison base.
 * @param props - The change to show and what it is compared with
 * @returns The change line
 */
function ChangeLine({ change, comparisonLabel }: { change: number | null; comparisonLabel: string }) {
    return (
        // title shows the comparison base as hover hint, e.g. "ggü. Monatsdurchschnitt 2026"
        <span className={`${styles.change} ${getChangeClass(change)}`} title={comparisonLabel}>
            {formatPercentChange(change)}
        </span>
    );
}

/**
 * Header showing the number of transactions and the balance, income and expense totals
 * with their change to the monthly year average (month view) or the previous year (year view).
 * @param props - Transaction count, the summed amounts, their changes and the comparison label
 * @returns The overview header
 */
export function OverviewHeader({
    totalTransactions,
    totalExpenseSum,
    totalIncomeSum,
    currentBalance,
    balanceChange,
    incomeChange,
    expenseChange,
    comparisonLabel, }:
    {
        totalTransactions: number;
        totalExpenseSum: number;
        totalIncomeSum: number;
        currentBalance: number;
        balanceChange: number | null;
        incomeChange: number | null;
        expenseChange: number | null;
        comparisonLabel: string;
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
                <ChangeLine change={balanceChange} comparisonLabel={comparisonLabel} />
            </div>
            <div className={`${styles.totalBadge} ${styles.incomeContainer}`}>
                <span className={styles.totalLabelIncome}>Einnahmen</span>
                <span className={styles.totalAmountIncome}>{formatCurrency(totalIncomeSum)}</span>
                <ChangeLine change={incomeChange} comparisonLabel={comparisonLabel} />
            </div>
            <div className={`${styles.totalBadge} ${styles.expenseContainer}`}>
                <span className={styles.totalLabelExpense}>Ausgaben</span>
                <span className={styles.totalAmountExpense}>{formatCurrency(totalExpenseSum)}</span>
                <ChangeLine change={expenseChange} comparisonLabel={comparisonLabel} />
            </div>
        </header>);
}
