import { describe, it, expect } from 'vitest';
import { Category, MoneyFlowData, Transaction } from '@/app/interfaces/interfaces';
import {
  BUDGET_NODE_NAME,
  DEFICIT_NODE_NAME,
  SURPLUS_NODE_NAME,
  formatPercent,
  formatPercentChange,
  getPercentChange,
  addCategoryChanges,
  getMaxNodesPerColumn,
  getCategoryTotals,
  getMoneyFlow,
  getMonthlyTotals,
  roundCents,
  averageAmount,
  scaleCategoryTotals,
  getYearAverages,
} from '../utils/chart-data';
import { UNCATEGORIZED } from '../utils/category';


/**
 * Small factory so each test only has to set the fields it actually cares about.
 * @param overrides - Fields that replace the default values
 * @returns A complete transaction
 */
function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'test-id',
    type: 'Ausgabe',
    amount: 10,
    categoryId: 'food',
    date: '2026-01-01',
    isRecurring: false,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

const categories: Category[] = [
  { id: 'food', name: 'Lebensmittel', color: '#3B6D11' },
  { id: 'home', name: 'Wohnen', color: '#185FA5' },
  { id: 'salary', name: 'Gehalt', color: '#04342C' },
];

/**
 * Sums all link values that end in (or start at) the budget node.
 * @param flow - Money flow data to check
 * @returns Incoming and outgoing sum of the budget node
 */
function getBudgetFlows(flow: MoneyFlowData) {
  const budgetIndex = flow.nodes.findIndex((n) => n.name === BUDGET_NODE_NAME);
  const incoming = flow.links.filter((l) => l.target === budgetIndex).reduce((sum, l) => sum + l.value, 0);
  const outgoing = flow.links.filter((l) => l.source === budgetIndex).reduce((sum, l) => sum + l.value, 0);
  return { incoming, outgoing };
}

const nodeNames = (flow: MoneyFlowData) => flow.nodes.map((n) => n.name);


describe('roundCents', () => {
  it('removes floating point leftovers', () => {
    expect(roundCents(0.1 + 0.2)).toBe(0.3);
  });
});


describe('formatPercent', () => {
  it('formats a ratio as German percent with one decimal', () => {
    expect(formatPercent(0.256).replace(/\s/g, ' ')).toBe('25,6 %');
  });
});


describe('getMonthlyTotals', () => {
  it('always returns 12 months, empty months with 0', () => {
    const result = getMonthlyTotals([], 2026);
    expect(result).toHaveLength(12);
    expect(result.every((m) => m.income === 0 && m.expense === 0)).toBe(true);
  });

  it('sums income and expenses per month', () => {
    const result = getMonthlyTotals([
      makeTransaction({ date: '2026-03-01', type: 'Einnahme', amount: 100 }),
      makeTransaction({ date: '2026-03-15', type: 'Ausgabe', amount: 20 }),
      makeTransaction({ date: '2026-03-31', type: 'Ausgabe', amount: 5.5 }),
    ], 2026);
    expect(result[2]).toMatchObject({ month: 3, income: 100, expense: 25.5 });
  });

  it('ignores transactions of other years', () => {
    const result = getMonthlyTotals([makeTransaction({ date: '2025-03-01', amount: 99 })], 2026);
    expect(result[2].expense).toBe(0);
  });

  it('uses German month labels', () => {
    expect(getMonthlyTotals([], 2026)[2].label).toMatch(/^Mär/);
  });
});


describe('getCategoryTotals', () => {
  const transactions = [
    makeTransaction({ categoryId: 'food', amount: 30 }),
    makeTransaction({ categoryId: 'food', amount: 10 }),
    makeTransaction({ categoryId: 'home', amount: 60 }),
    makeTransaction({ categoryId: 'salary', type: 'Einnahme', amount: 1000 }),
  ];

  it('sums only the given type, biggest amount first', () => {
    const result = getCategoryTotals(transactions, categories, 'Ausgabe');
    expect(result.map((r) => [r.categoryId, r.amount])).toEqual([['home', 60], ['food', 40]]);
  });

  it('calculates shares that add up to 100 %', () => {
    const result = getCategoryTotals(transactions, categories, 'Ausgabe');
    expect(result.map((r) => r.ratio)).toEqual([0.6, 0.4]);
  });

  it('collects unknown categories in "Ohne Kategorie"', () => {
    const result = getCategoryTotals([makeTransaction({ categoryId: 'deleted' })], categories, 'Ausgabe');
    expect(result[0]).toMatchObject({ categoryId: UNCATEGORIZED.id, name: UNCATEGORIZED.name });
  });

  it('returns an empty list without matching transactions', () => {
    expect(getCategoryTotals([], categories, 'Ausgabe')).toEqual([]);
  });
});


describe('getMoneyFlow', () => {
  it('returns no nodes without transactions', () => {
    expect(getMoneyFlow([], categories)).toEqual({ nodes: [], links: [] });
  });

  it('adds a surplus node when income is higher than expenses', () => {
    const flow = getMoneyFlow([
      makeTransaction({ categoryId: 'salary', type: 'Einnahme', amount: 1000 }),
      makeTransaction({ categoryId: 'home', amount: 600 }),
    ], categories);

    expect(nodeNames(flow)).toEqual([BUDGET_NODE_NAME, 'Gehalt', 'Wohnen', SURPLUS_NODE_NAME]);
    expect(flow.links.at(-1)?.value).toBe(400);
  });

  it('adds a deficit node when expenses are higher than income', () => {
    const flow = getMoneyFlow([
      makeTransaction({ categoryId: 'salary', type: 'Einnahme', amount: 100 }),
      makeTransaction({ categoryId: 'home', amount: 150 }),
    ], categories);

    expect(nodeNames(flow)).toContain(DEFICIT_NODE_NAME);
    expect(nodeNames(flow)).not.toContain(SURPLUS_NODE_NAME);
  });

  it('works without any income (everything is deficit)', () => {
    const flow = getMoneyFlow([makeTransaction({ categoryId: 'home', amount: 50 })], categories);
    expect(nodeNames(flow)).toEqual([BUDGET_NODE_NAME, DEFICIT_NODE_NAME, 'Wohnen']);
  });

  it('adds no extra node and no zero link when income equals expenses', () => {
    const flow = getMoneyFlow([
      makeTransaction({ categoryId: 'salary', type: 'Einnahme', amount: 0.3 }),
      makeTransaction({ categoryId: 'food', amount: 0.1 }),
      makeTransaction({ categoryId: 'home', amount: 0.2 }),
    ], categories);

    expect(nodeNames(flow)).not.toContain(SURPLUS_NODE_NAME);
    expect(nodeNames(flow)).not.toContain(DEFICIT_NODE_NAME);
    expect(flow.links.every((l) => l.value > 0)).toBe(true);
  });

  it('keeps incoming and outgoing sums of the budget node equal', () => {
    const flow = getMoneyFlow([
      makeTransaction({ categoryId: 'salary', type: 'Einnahme', amount: 500 }),
      makeTransaction({ categoryId: 'food', amount: 320.4 }),
      makeTransaction({ categoryId: 'home', amount: 410 }),
    ], categories);

    const { incoming, outgoing } = getBudgetFlows(flow);
    expect(roundCents(incoming)).toBe(roundCents(outgoing));
  });
});

describe('getPercentChange', () => {
  it('returns a positive ratio for an increase', () => {
    expect(getPercentChange(120, 100)).toBeCloseTo(0.2);
  });

  it('returns a negative ratio for a decrease', () => {
    expect(getPercentChange(75, 100)).toBeCloseTo(-0.25);
  });

  it('returns null when there is no previous value', () => {
    expect(getPercentChange(50, 0)).toBeNull();
  });

  it('keeps the sign meaningful for a negative previous value', () => {
    // balance improved from -100 to -50, so the change is positive
    expect(getPercentChange(-50, -100)).toBeCloseTo(0.5);
  });
});

describe('formatPercentChange', () => {
  it('adds a plus sign to positive changes', () => {
    expect(formatPercentChange(0.125)).toMatch(/^\+12,5\s%$/);
  });

  it('adds a minus sign to negative changes', () => {
    expect(formatPercentChange(-0.03)).toMatch(/^[-−]3\s%$/);
  });

  it('shows a dash when the change is not comparable', () => {
    expect(formatPercentChange(null)).toBe('–');
  });
});

describe('addCategoryChanges', () => {
  const base = { name: 'Test', color: '#000', ratio: 1 };

  it('adds the change for categories that exist in both periods and null for new ones', () => {
    const result = addCategoryChanges(
      [{ ...base, categoryId: 'a', amount: 150 }, { ...base, categoryId: 'b', amount: 20 }],
      [{ ...base, categoryId: 'a', amount: 100 }]
    );
    expect(result[0].change).toBeCloseTo(0.5);
    expect(result[1].change).toBeNull();
  });
});

describe('getMaxNodesPerColumn', () => {
  it('counts the nodes of the fuller side of the budget', () => {
    const flow: MoneyFlowData = {
      nodes: [
        { name: BUDGET_NODE_NAME, color: '' },
        { name: 'Gehalt', color: '' },
        { name: 'Miete', color: '' },
        { name: 'Essen', color: '' },
      ],
      links: [
        { source: 1, target: 0, value: 100 },
        { source: 0, target: 2, value: 60 },
        { source: 0, target: 3, value: 40 },
      ],
    };
    expect(getMaxNodesPerColumn(flow)).toBe(2);
  });
});


describe('averageAmount', () => {
  it('divides the total by the number of months, rounded to cents', () => {
    expect(averageAmount(100, 3)).toBe(33.33);
  });

  it('returns 0 when there are no months', () => {
    expect(averageAmount(100, 0)).toBe(0);
  });
});


describe('scaleCategoryTotals', () => {
  it('divides every amount and keeps the ratio', () => {
    const totals = [{ categoryId: 'food', name: 'Lebensmittel', color: '#3B6D11', amount: 300, ratio: 0.75 }];
    expect(scaleCategoryTotals(totals, 3)).toEqual([{ ...totals[0], amount: 100 }]);
  });
});


describe('getYearAverages', () => {
  it('averages income and expenses over the months with bookings', () => {
    const transactions = [
      makeTransaction({ type: 'Einnahme', amount: 3000, date: '2026-01-15' }),
      makeTransaction({ type: 'Einnahme', amount: 1000, date: '2026-02-15' }),
      makeTransaction({ type: 'Ausgabe', amount: 500, date: '2026-02-20' }),
    ];
    expect(getYearAverages(getMonthlyTotals(transactions, 2026), 2)).toEqual({ income: 2000, expense: 250 });
  });

  it('returns 0 for both without months', () => {
    expect(getYearAverages(getMonthlyTotals([], 2026), 0)).toEqual({ income: 0, expense: 0 });
  });
});
