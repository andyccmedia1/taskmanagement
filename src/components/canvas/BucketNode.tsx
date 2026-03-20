import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

interface BucketData {
    label: string
    color: 'violet' | 'emerald' | 'amber'
    width: number
    height: number
}

const colorMap = {
    violet: {
        bg: 'rgba(30, 20, 51, 0.6)',
        border: '#3b1e73',
        accent: '#9b8bff',
        glow: 'rgba(124, 58, 237, 0.15)',
    },
    emerald: {
        bg: 'rgba(13, 35, 32, 0.6)',
        border: '#14533d',
        accent: '#75d398',
        glow: 'rgba(5, 150, 105, 0.15)',
    },
    amber: {
        bg: 'rgba(42, 31, 10, 0.6)',
        border: '#78350f',
        accent: '#ffae5a',
        glow: 'rgba(217, 119, 6, 0.15)',
    },
}

function BucketNode({ data }: NodeProps) {
    const d = data as unknown as BucketData
    const colors = colorMap[d.color] || colorMap.violet

    return (
        <div
            style={{
                width: d.width || 520,
                height: d.height || 500,
                background: colors.bg,
                border: `1.5px dashed ${colors.border}`,
                borderRadius: 16,
                padding: '16px 20px',
                position: 'relative',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                pointerEvents: 'none',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                    pointerEvents: 'none',
                }}
            >
                <div
                    style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: colors.accent,
                        boxShadow: `0 0 8px ${colors.accent}`,
                    }}
                />
                <span
                    style={{
                        fontSize: 13,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: colors.accent,
                        opacity: 0.9,
                    }}
                >
                    {d.label}
                </span>
            </div>

            {/* Invisible handles so React Flow doesn't complain */}
            <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
            <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
        </div>
    )
}

export default memo(BucketNode)
