'use client';
import { ResponsiveContainer, Sankey, SankeyNodeProps, Tooltip } from 'recharts';
import { MoneyFlowNode, MoneyFlowSankeyProps } from '@/app/interfaces/interfaces';
import { formatCurrency } from '@/utils/currency';
import { CHART_COLORS, getMaxNodesPerColumn } from '@/utils/chart-data';
import styles from './money-flow-sankey.module.scss';

const MIN_CHART_HEIGHT = 320;
const LABEL_SPACE = 150;
const LABEL_GAP = 4;
const NODE_WIDTH = 12;
// height of the two-line label (name + amount); also used as minimum gap between nodes, so labels never overlap
const LABEL_BLOCK_HEIGHT = 30;
// extra height per node so even small amounts get a visible flow
const MIN_NODE_SPACE = 6;
// length of the small line that connects a bar with its label
const CONNECTOR_LENGTH = 8;
// vertical center of the first label line, measured from the top of the node
const FIRST_LINE_CENTER = 7;
// room below the chart so the label of the lowest node is not cut off
const BOTTOM_MARGIN = LABEL_BLOCK_HEIGHT;
// room above the chart for the budget label that sits on top of its bar
const TOP_MARGIN = 40;

/**
 * Custom Sankey node: a colored bar with name and amount next to the start of its branch.
 * Income nodes get their label on the left, expense nodes on the right, the budget node on top.
 * A small line connects the bar with its label.
 * @param props - Position, size and data of the node, provided by Recharts
 * @returns The SVG elements of one node
 */
function FlowNode({ x, y, width, height, payload }: SankeyNodeProps) {
    const { color } = payload as unknown as MoneyFlowNode;
    const isFirstColumn = payload.depth === 0;
    // the budget is always the only node of the middle column (income/deficit flow in, expenses/surplus flow out)
    const isBudget = payload.depth === 1;

    // budget label sits centered above its bar, so it does not cover the flows next to it
    if (isBudget) {
        const centerX = x + width / 2;
        return (
            <g>
                <rect x={x} y={y} width={width} height={height} fill={color} />
                <text x={centerX} y={y - 22} textAnchor="middle" className={styles.nodeName}>
                    {payload.name}
                    <tspan x={centerX} dy="1.2em" className={styles.nodeValue}>
                        {formatCurrency(payload.value)}
                    </tspan>
                </text>
            </g>
        );
    }

    // connector starts at the bar edge and points away from the chart
    const barEdgeX = isFirstColumn ? x : x + width;
    const connectorEndX = isFirstColumn ? barEdgeX - CONNECTOR_LENGTH : barEdgeX + CONNECTOR_LENGTH;
    const textX = isFirstColumn ? connectorEndX - LABEL_GAP : connectorEndX + LABEL_GAP;
    // label starts at the top of the node (start of the branch), connector is aligned with the first line
    const lineY = y + Math.min(FIRST_LINE_CENTER, height / 2);

    return (
        <g>
            <rect x={x} y={y} width={width} height={height} fill={color} />
            <line x1={barEdgeX} y1={lineY} x2={connectorEndX} y2={y + FIRST_LINE_CENTER} className={styles.connector} />
            <text
                x={textX}
                y={y + FIRST_LINE_CENTER}
                dominantBaseline="middle"
                textAnchor={isFirstColumn ? 'end' : 'start'}
                className={styles.nodeName}
            >
                {payload.name}
                <tspan x={textX} dy="1.2em" className={styles.nodeValue}>
                    {formatCurrency(payload.value)}
                </tspan>
            </text>
        </g>
    );
}

/**
 * Sankey diagram of the money flow: income categories → budget → expense categories (+ surplus or deficit).
 * @param props - Nodes and links prepared by `getMoneyFlow`
 * @returns The responsive Sankey diagram
 */
export default function MoneyFlowSankey({ data }: MoneyFlowSankeyProps) {
    // the fullest column decides the height, so every label there has its own row
    const height = Math.max(
        MIN_CHART_HEIGHT,
        getMaxNodesPerColumn(data) * (LABEL_BLOCK_HEIGHT + MIN_NODE_SPACE) + TOP_MARGIN + BOTTOM_MARGIN
    );

    return (
        <ResponsiveContainer width="100%" height={height}>
            <Sankey
                data={data}
                node={FlowNode}
                nodeWidth={NODE_WIDTH}
                nodePadding={LABEL_BLOCK_HEIGHT}
                link={{ stroke: CHART_COLORS.link, strokeOpacity: 0.35 }}
                margin={{ top: TOP_MARGIN, bottom: BOTTOM_MARGIN, left: LABEL_SPACE, right: LABEL_SPACE }}
            >
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            </Sankey>
        </ResponsiveContainer>
    );
}
