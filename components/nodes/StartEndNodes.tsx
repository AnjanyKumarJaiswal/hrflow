'use client';
import { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { Play, Square } from 'lucide-react';

const nodeBase = (selected: boolean): React.CSSProperties => ({
  background: selected ? '#1c1c1c' : '#131313',
  border: `1px solid ${selected ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.08)'}`,
  borderRadius: 12,
  padding: '13px 16px',
  minWidth: 190,
  cursor: 'pointer',
  boxShadow: selected
    ? '0 0 0 1.5px rgba(255,255,255,0.22), 0 8px 32px rgba(0,0,0,0.8)'
    : '0 4px 16px rgba(0,0,0,0.6)',
  transition: 'all 0.18s ease',
  fontFamily: "'Manrope', sans-serif",
});

const iconWrap = (size = 30): React.CSSProperties => ({
  width: size,
  height: size,
  borderRadius: 8,
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});

const typeLabel = (shade = '#707070'): React.CSSProperties => ({
  fontSize: 9,
  fontWeight: 600,
  color: shade,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
  marginBottom: 3,
});

const mainLabel: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#f0f0f0',
  lineHeight: '1.3',
};

const subText: React.CSSProperties = {
  fontSize: 11,
  color: '#4a4a4a',
  marginTop: 2,
};

const handleStyle = (shade: string): React.CSSProperties => ({
  background: shade,
  border: `1.5px solid rgba(255,255,255,0.12)`,
  width: 9,
  height: 9,
});

export const StartNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as NodeData;
  const selectNode = useWorkflowStore((s) => s.selectNode);

  const handleClick = useCallback(() => { selectNode(id); }, [id, selectNode]);

  return (
    <div onClick={handleClick} style={nodeBase(!!selected)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={iconWrap()}>
          <Play size={13} color="#d4d4d4" fill="#d4d4d4" />
        </div>
        <div>
          <div style={typeLabel('#888')}>Start</div>
          <div style={mainLabel}>{nodeData.label}</div>
          {nodeData.meta && <div style={subText}>{nodeData.meta}</div>}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={handleStyle('#d4d4d4')} />
    </div>
  );
});
StartNode.displayName = 'StartNode';

export const EndNode = memo(({ id, data, selected }: NodeProps) => {
  const nodeData = data as NodeData;
  const selectNode = useWorkflowStore((s) => s.selectNode);

  return (
    <div onClick={() => selectNode(id)} style={nodeBase(!!selected)}>
      <Handle type="target" position={Position.Top} style={handleStyle('#6a6a6a')} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={iconWrap()}>
          <Square size={12} color="#888" />
        </div>
        <div>
          <div style={typeLabel('#555')}>End</div>
          <div style={mainLabel}>{nodeData.label}</div>
          {nodeData.endMessage && (
            <div style={{ ...subText, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {nodeData.endMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
EndNode.displayName = 'EndNode';
