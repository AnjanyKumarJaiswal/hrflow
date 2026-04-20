'use client';
import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { ShieldCheck, Clock } from 'lucide-react';
import type { NodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/lib/store/workflowStore';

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

export const ApprovalNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as NodeData;
  const selectNode = useWorkflowStore((s) => s.selectNode);

  return (
    <div onClick={() => selectNode(id)} style={nodeBase(!!selected)}>
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#c0c0c0', border: '1.5px solid rgba(255,255,255,0.12)', width: 9, height: 9 }}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginTop: 2,
        }}>
          <ShieldCheck size={13} color="#c0c0c0" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, fontWeight: 600, color: '#666', textTransform: 'uppercase' as const, letterSpacing: '0.1em', marginBottom: 3 }}>
            Approval
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#f0f0f0', marginBottom: 7, lineHeight: '1.3' }}>
            {nodeData.label}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
            {nodeData.approverRole && (
              <span style={{
                fontSize: 10, color: '#c8c8c8',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 5, padding: '2px 8px', fontWeight: 600,
              }}>
                {nodeData.approverRole}
              </span>
            )}
            {(nodeData.autoApproveThreshold ?? 0) > 0 && (
              <span style={{
                display: 'flex', alignItems: 'center', gap: 3,
                fontSize: 10, color: '#555',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 5, padding: '2px 7px',
              }}>
                <Clock size={9} /> Auto: {nodeData.autoApproveThreshold}d
              </span>
            )}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#c0c0c0', border: '1.5px solid rgba(255,255,255,0.12)', width: 9, height: 9 }}
      />
    </div>
  );
});
ApprovalNode.displayName = 'ApprovalNode';
