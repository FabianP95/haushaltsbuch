import { SelectedPeriod, SideDateOption, Transaction } from '@/app/interfaces/interfaces';

export const MONTHS_PER_YEAR = 12;

/**
 * Reads year and month directly from the ISO string "YYYY-MM-DD" to avoid timezone shifts of `new Date('YYYY-MM-DD')`.
 * @param date - ISO date string, e.g. "2026-03-15"
 * @returns The year and the 1-based month
 */
export function getYearAndMonth(date: string): { year: number; month: number } {
    const [year, month] = date.split('-').map(Number);
    return { year, month };
}

/**
 * Collects every year that has bookings plus the current year, without duplicates, newest first.
 * @param transactions - All transactions to scan for years
 * @param currentYear - Year that is always included, even without bookings
 * @returns Unique years sorted in descending order
 */
export function getAvailableYears(transactions: Transaction[], currentYear: number): number[] {
    const years = new Set<number>([currentYear]);
    transactions.forEach((t) => years.add(getYearAndMonth(t.date).year));
    return [...years].toSorted((a, b) => b - a);
}

/**
 * Returns the German month name, e.g. 1 -> "Januar".
 * @param monthNumber - 1-based month number (1-12)
 * @returns The month name in German
 */
export function getMonthName(monthNumber: number): string {
    return new Date(2000, monthNumber - 1, 1).toLocaleDateString('de-DE', { month: 'long' });
}

/**
 * Returns the short German month name, e.g. 3 -> "März", 10 -> "Okt.".
 * @param monthNumber - 1-based month number (1-12)
 * @returns The abbreviated month name in German
 */
export function getShortMonthName(monthNumber: number): string {
    return new Date(2000, monthNumber - 1, 1).toLocaleDateString('de-DE', { month: 'short' });
}

/**
 * Builds a readable label for the selected period, e.g. "Mai 2026" or "2026" for the whole year.
 * @param period - Selected year and month (`month: null` means the whole year)
 * @returns The period label
 */
export function getPeriodLabel(period: SelectedPeriod): string {
    return period.month === null ? String(period.year) : `${getMonthName(period.month)} ${period.year}`;
}

/**
 * Returns the period right before the given one: the previous month, or the previous year for a year view.
 * @param period - Selected year and month (`month: null` means the whole year)
 * @returns The previous period, January rolls back to December of the previous year
 */
export function getPreviousPeriod(period: SelectedPeriod): SelectedPeriod {
    // year view compares with the whole previous year
    if (period.month === null) return { year: period.year - 1, month: null };
    // January has no previous month in the same year, so jump to December of last year
    if (period.month === 1) return { year: period.year - 1, month: MONTHS_PER_YEAR };
    return { year: period.year, month: period.month - 1 };
}

/**
 * Describes what the percent changes compare with: the monthly average of the year or the previous year.
 * @param period - Selected year and month (`month: null` means the whole year)
 * @returns A short German label, e.g. "ggü. Monatsdurchschnitt 2026" or "ggü. Vorjahr 2025"
 */
export function getComparisonLabel(period: SelectedPeriod): string {
    // the year view is compared with the whole previous year, a month with the average month of its year
    return period.month === null ? `ggü. Vorjahr ${period.year - 1}` : `ggü. Monatsdurchschnitt ${period.year}`;
}

/**
 * Counts the months of a year that have at least one booking, used as divisor for the monthly average.
 * @param transactions - Transactions to scan (bookings of other years are ignored)
 * @param year - Year whose months are counted
 * @returns Number of distinct months (0-12) with bookings
 */
export function countMonthsWithBookings(transactions: Transaction[], year: number): number {
    // a Set keeps every month only once, no matter how many bookings it has
    const months = new Set<number>();
    transactions.forEach((t) => {
        const { year: transactionYear, month } = getYearAndMonth(t.date);
        if (transactionYear === year) months.add(month);
    });
    return months.size;
}

/**
 * Builds the 12 month options (value 1-12) for the sidebar.
 * @returns One option per month with its number and German label
 */
export function getMonthOptions(): SideDateOption[] {
    return Array.from({ length: MONTHS_PER_YEAR }, (_, index) => ({
        value: index + 1,
        label: getMonthName(index + 1)
    }));
}

/**
 * Checks whether an ISO date lies in the selected year and (if set) the selected month.
 * @param date - ISO date string, e.g. "2026-03-15"
 * @param period - Selected year and month (`month: null` means the whole year)
 * @returns `true` if the date is inside the period
 */
export function isInPeriod(date: string, period: SelectedPeriod): boolean {
    const { year, month } = getYearAndMonth(date);
    if (year !== period.year) return false;
    return period.month === null || month === period.month;
}

/**
 * Applies time filter and category filter in one place.
 * @param transactions - All transactions to filter
 * @param period - Selected year and month
 * @param categoryId - Category id to keep, or 'all' for no category restriction
 * @returns Only the transactions matching both filters
 */
export function filterTransactions(
    transactions: Transaction[],
    period: SelectedPeriod,
    categoryId: string
): Transaction[] {
    return transactions.filter(
        (t) => isInPeriod(t.date, period) && (categoryId === 'all' || t.categoryId === categoryId)
    );
}
