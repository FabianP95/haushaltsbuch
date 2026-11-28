'use client';
import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MonthlyBarChartProps } from '@/app/interfaces/interfaces';
import { formatCurrency, formatCurrencyShort } from '@/utils/currency';
import { CHART_COLORS } from '@/utils/chart-data';

const CHART_HEIGHT = 320;
const Y_AXIS_WIDTH = 80;
// dash pattern of the average lines, so they differ visually from the grid lines ("3 3")
const AVERAGE_LINE_DASH = '6 4';

/**
 * Column chart with income and expenses per month of one year,
 * plus one dashed line each for the average monthly income and expenses.
 * @param props - 12 monthly totals (January to December) and the yearly averages
 * @returns The responsive bar chart
 */
export default function MonthlyBarChart({ data, averages }: MonthlyBarChartProps) {
    return (
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" />
                <YAxis tickFormatter={formatCurrencyShort} width={Y_AXIS_WIDTH} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="income" name="Einnahmen" fill={CHART_COLORS.income} radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Ausgaben" fill={CHART_COLORS.expense} radius={[4, 4, 0, 0]} />
                {/* average lines are drawn after the bars so they stay visible on top of them */}
                {averages.income > 0 && (
                    <ReferenceLine
                        y={averages.income}
                        stroke={CHART_COLORS.income}
                        strokeDasharray={AVERAGE_LINE_DASH}
                        strokeWidth={2}
                        label={{ value: `Ø Einnahmen ${formatCurrencyShort(averages.income)}`, position: 'insideTopRight', fill: CHART_COLORS.income, fontSize: 12 }}
                    />
                )}
                {averages.expense > 0 && (
                    <ReferenceLine
                        y={averages.expense}
                        stroke={CHART_COLORS.expense}
                        strokeDasharray={AVERAGE_LINE_DASH}
                        strokeWidth={2}
                        label={{ value: `Ø Ausgaben ${formatCurrencyShort(averages.expense)}`, position: 'insideBottomRight', fill: CHART_COLORS.expense, fontSize: 12 }}
                    />
                )}
            </BarChart>
        </ResponsiveContainer>
    );
}
