'use client';
import { useMemo } from 'react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CategoryLegendProps, CategoryPieChartProps } from '@/app/interfaces/interfaces';
import { formatCurrency } from '@/utils/currency';
import { formatPercent, formatPercentChange } from '@/utils/chart-data';
import { UNCATEGORIZED } from '@/utils/category';
import styles from './category-pie-chart.module.scss';

const CHART_HEIGHT = 280;

/**
 * "Ohne Kategorie" is no real category, so it cannot be used as a filter.
 * @param categoryId - Id of the clicked category
 * @returns `true` if the category can be selected in the filter
 */
const isSelectable = (categoryId: string) => categoryId !== UNCATEGORIZED.id;

/**
 * Picks the color class for a change: green for plus, red for minus, grey for 0 or not comparable.
 * @param change - Change ratio, `null` or `undefined`
 * @returns The CSS module class name
 */
function getChangeClass(change: number | null | undefined): string {
    if (change === null || change === undefined || change === 0) return styles.changeNeutral;
    return change > 0 ? styles.changePositive : styles.changeNegative;
}

/**
 * Legend next to the donut: one button per category with color, name, amount and share.
 * @param props - Category totals, the comparison label and the select callback
 * @returns The legend list
 */
function CategoryLegend({ data, comparisonLabel, onSelectCategory }: CategoryLegendProps) {
    return (
        <ul className={styles.legend}>
            {data.map((entry) => (
                <li key={entry.categoryId}>
                    <button
                        type="button"
                        className={styles.legendButton}
                        disabled={!isSelectable(entry.categoryId)}
                        onClick={() => onSelectCategory(entry.categoryId)}
                        aria-label={`${entry.name}: ${formatCurrency(entry.amount)}, ${formatPercent(entry.ratio)}, ${formatPercentChange(entry.change)} ${comparisonLabel} – Buchungen anzeigen`}
                    >
                        <span className={styles.legendColor} style={{ backgroundColor: entry.color }} />
                        <span className={styles.legendName}>{entry.name}</span>
                        <span className={styles.legendAmount}>{formatCurrency(entry.amount)}</span>
                        <span className={styles.legendPercent}>{formatPercent(entry.ratio)}</span>
                        {/* change to the monthly year average or the previous year, colored like in the header */}
                        <span className={`${styles.legendChange} ${getChangeClass(entry.change)}`} title={comparisonLabel}>
                            {formatPercentChange(entry.change)}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    );
}

/**
 * Donut chart of the expenses per category; clicking a segment or legend entry sets the category filter.
 * @param props - Totals per category, their sum, the comparison label and the select callback
 * @returns The donut chart with legend
 */
export default function CategoryPieChart({ data, total, comparisonLabel, onSelectCategory }: CategoryPieChartProps) {

    const pieData = useMemo(() => data.map((entry) => ({ ...entry, fill: entry.color })), [data]);

    /**
     * Sets the category filter, unless the category is the "Ohne Kategorie" fallback.
     * @param categoryId - Id of the clicked category
     */
    function handleSelect(categoryId: string) {
        if (isSelectable(categoryId)) {
            onSelectCategory(categoryId);
        }
    }

    return (
        <div className={styles.pieLayout}>
            <div className={styles.chartWrapper}>
                <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
                    <PieChart>
                        <Pie
                            data={pieData}
                            dataKey="amount"
                            nameKey="name"
                            innerRadius="60%"
                            outerRadius="90%"
                            paddingAngle={1}
                            className={styles.pie}
                            onClick={(_, index) => handleSelect(pieData[index].categoryId)}
                        />
                        <Tooltip
                            formatter={(value, name, item) => [
                                `${formatCurrency(Number(value))} (${formatPercent(item.payload.ratio)}, ${formatPercentChange(item.payload.change)} ${comparisonLabel})`,
                                name,
                            ]}
                        />
                    </PieChart>
                </ResponsiveContainer>

                <div className={styles.centerLabel}>
                    <span className={styles.centerCaption}>Gesamt</span>
                    <span className={styles.centerValue}>{formatCurrency(total)}</span>
                </div>
            </div>

            <CategoryLegend data={data} comparisonLabel={comparisonLabel} onSelectCategory={handleSelect} />
        </div>
    );
}
