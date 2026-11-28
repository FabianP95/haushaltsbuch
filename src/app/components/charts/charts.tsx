'use client';
import { useMemo, useState } from 'react';
import { ChartCardProps, ChartSwitcherProps, ChartType, ChartTypeOption, ChartsProps } from '@/app/interfaces/interfaces';
import { countMonthsWithBookings, filterTransactions, getComparisonLabel, getPeriodLabel, getPreviousPeriod } from '@/utils/date-filter';
import { addCategoryChanges, getCategoryTotals, getMoneyFlow, getMonthlyTotals, getYearAverages, scaleCategoryTotals } from '@/utils/chart-data';
import MonthlyBarChart from './monthly-bar-chart/monthly-bar-chart';
import CategoryPieChart from './category-pie-chart/category-pie-chart';
import MoneyFlowSankey from './money-flow-sankey/money-flow-sankey';
import styles from './charts.module.scss';

const CHART_TYPE_OPTIONS: ChartTypeOption[] = [
    { value: 'bar', label: 'Säulendiagramm' },
    { value: 'pie', label: 'Kreisdiagramm' },
    { value: 'sankey', label: 'Sankey-Diagramm' },
];

/**
 * Button group to choose which chart is shown.
 * @param props - The active chart and the select callback
 * @returns The chart switcher
 */
function ChartSwitcher({ activeChart, onSelectChart }: ChartSwitcherProps) {
    return (
        <div className={styles.chartSwitcher} role="group" aria-label="Diagramm wählen">
            {CHART_TYPE_OPTIONS.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={activeChart === option.value}
                    className={`${styles.chartButton} ${activeChart === option.value ? styles.activeChartButton : ''}`}
                    onClick={() => onSelectChart(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

/**
 * Card with a title that shows either the chart or an empty-state message.
 * @param props - Title, empty flag, empty message and the chart as children
 * @returns The chart card
 */
function ChartCard({ title, isEmpty, emptyMessage, children }: ChartCardProps) {
    return (
        <section className={styles.chartCard}>
            <h2 className={styles.chartTitle}>{title}</h2>
            {isEmpty ? (
                <div className={styles.emptyState}>
                    <p>{emptyMessage}</p>
                </div>
            ) : children}
        </section>
    );
}

/**
 * Chart area: shows either the bar, pie or Sankey chart for the selected period and category.
 * @param props - Categories, all transactions, the selected filters and the category select callback
 * @returns The charts view
 */
export default function Charts({
    categories,
    transactions,
    selectedPeriod,
    selectedCategoryId,
    onSelectCategory,
}: ChartsProps) {

    const [activeChart, setActiveChart] = useState<ChartType>('bar');

    const yearTransactions = useMemo(
        () => filterTransactions(transactions, { year: selectedPeriod.year, month: null }, selectedCategoryId),
        [transactions, selectedPeriod.year, selectedCategoryId]
    );

    const periodTransactions = useMemo(
        () => filterTransactions(transactions, selectedPeriod, selectedCategoryId),
        [transactions, selectedPeriod, selectedCategoryId]
    );

    const monthlyTotals = useMemo(
        () => getMonthlyTotals(yearTransactions, selectedPeriod.year),
        [yearTransactions, selectedPeriod.year]
    );

    // months of the year with any booking (all categories), divisor for every monthly average
    const monthCount = useMemo(
        () => countMonthsWithBookings(transactions, selectedPeriod.year),
        [transactions, selectedPeriod.year]
    );

    // average income/expense per month, drawn as reference lines in the bar chart
    const yearAverages = useMemo(
        () => getYearAverages(monthlyTotals, monthCount),
        [monthlyTotals, monthCount]
    );

    // bookings of the previous year, only needed as comparison base in the year view
    const previousYearTransactions = useMemo(
        () => filterTransactions(transactions, getPreviousPeriod({ year: selectedPeriod.year, month: null }), selectedCategoryId),
        [transactions, selectedPeriod.year, selectedCategoryId]
    );

    const isYearView = selectedPeriod.month === null;

    const expenseTotals = useMemo(
        () => addCategoryChanges(
            getCategoryTotals(periodTransactions, categories, 'Ausgabe'),
            // year view compares with the previous year, a month with the average month of its year
            isYearView
                ? getCategoryTotals(previousYearTransactions, categories, 'Ausgabe')
                : scaleCategoryTotals(getCategoryTotals(yearTransactions, categories, 'Ausgabe'), monthCount)
        ),
        [periodTransactions, previousYearTransactions, yearTransactions, categories, isYearView, monthCount]
    );

    // same breakdown as for expenses, but for the income categories
    const incomeTotals = useMemo(
        () => addCategoryChanges(
            getCategoryTotals(periodTransactions, categories, 'Einnahme'),
            isYearView
                ? getCategoryTotals(previousYearTransactions, categories, 'Einnahme')
                : scaleCategoryTotals(getCategoryTotals(yearTransactions, categories, 'Einnahme'), monthCount)
        ),
        [periodTransactions, previousYearTransactions, yearTransactions, categories, isYearView, monthCount]
    );

    const expenseSum = expenseTotals.reduce((sum, t) => sum + t.amount, 0);
    const incomeSum = incomeTotals.reduce((sum, t) => sum + t.amount, 0);

    const moneyFlow = useMemo(
        () => getMoneyFlow(periodTransactions, categories),
        [periodTransactions, categories]
    );

    const periodLabel = getPeriodLabel(selectedPeriod);
    // tells the pie legend what its percent changes compare with
    const comparisonLabel = getComparisonLabel(selectedPeriod);

    return (
        <div className={styles.chartsContainer}>
            <ChartSwitcher activeChart={activeChart} onSelectChart={setActiveChart} />

            {activeChart === 'bar' && (
                <ChartCard
                    title={`Einnahmen & Ausgaben ${selectedPeriod.year}`}
                    isEmpty={yearTransactions.length === 0}
                    emptyMessage={`Keine Buchungen im Jahr ${selectedPeriod.year} vorhanden.`}
                >
                    <MonthlyBarChart data={monthlyTotals} averages={yearAverages} />
                </ChartCard>
            )}

            {activeChart === 'pie' && (
                <>
                    <ChartCard
                        title={`Ausgaben nach Kategorie – ${periodLabel}`}
                        isEmpty={expenseTotals.length === 0}
                        emptyMessage="Keine Ausgaben im gewählten Zeitraum vorhanden."
                    >
                        <CategoryPieChart data={expenseTotals} total={expenseSum} comparisonLabel={comparisonLabel} onSelectCategory={onSelectCategory} />
                    </ChartCard>

                    {/* second donut with the income categories, shown right below the expenses */}
                    <ChartCard
                        title={`Einnahmen nach Kategorie – ${periodLabel}`}
                        isEmpty={incomeTotals.length === 0}
                        emptyMessage="Keine Einnahmen im gewählten Zeitraum vorhanden."
                    >
                        <CategoryPieChart data={incomeTotals} total={incomeSum} comparisonLabel={comparisonLabel} onSelectCategory={onSelectCategory} />
                    </ChartCard>
                </>
            )}

            {activeChart === 'sankey' && (
                <ChartCard
                    title={`Geldfluss – ${periodLabel}`}
                    isEmpty={moneyFlow.nodes.length === 0}
                    emptyMessage="Keine Buchungen im gewählten Zeitraum vorhanden."
                >
                    <MoneyFlowSankey data={moneyFlow} />
                </ChartCard>
            )}
        </div>
    );
}
