'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Zap } from 'lucide-react';
import type { NodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { AUTOMATION_ACTIONS } from '@/lib/api/mockApi';

const nodeBase = (selected: boolean): React.CSSProperties => ({
  background: selected ? '#1c1c1c' : '#131313',
  border: `1px solid ${selected ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.08)'}`,
  borderRadius: 12,
  padding: '13px 16px',
  minWidth: 210,
  cursor: 'pointer',
  boxShadow: selected
    ? '0 0 0 1.5px rgba(255,255,255,0.22), 0 8px 32px rgba(0,0,0,0.8)'
    : '0 4px 16px rgba(0,0,0,0.6)',
  transition: 'all 0.18s ease',
  fontFamily: "'Manrope', sans-serif",
});

export const AutomatedNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as NodeData;
  const selectNode = useWorkflowStore((s) => s.selectNode);

  const actionLabel = AUTOMATION_ACTIONS.find((a) => a.id === nodeData.action)?.label || nodeData.action || 'No action';

  return (
    <div onClick={() => selectNode(id)} style={nodeBase(!!selected)}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#b8b8b8', border: '1.5px solid rgba(255,255,255,0.12)', width: 9, height: 9 }}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginTop: 2,
        }}>
          <Zap size={13} color="#b8b8b8" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, fontWeight: 600, color: '#666', textTransform: 'uppercase' as const, letterSpacing: '0.1em', marginBottom: 3 }}>
            Automated
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#f0f0f0', marginBottom: 7, lineHeight: '1.3' }}>
            {nodeData.label}
          </div>
          <span style={{
            fontSize: 10, color: '#b0b0b0',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 5, padding: '2px 8px', fontWeight: 600,
          }}>
            {actionLabel}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#b8b8b8', border: '1.5px solid rgba(255,255,255,0.12)', width: 9, height: 9 }}
      />
    </div>
  );
});
AutomatedNode.displayName = 'AutomatedNode';
