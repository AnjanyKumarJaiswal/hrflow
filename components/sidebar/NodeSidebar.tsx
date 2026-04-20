'use client';
import { useState } from 'react';
import { Play, CheckSquare, ShieldCheck, Zap, Square, ChevronLeft, ChevronRight, Layers, Layout } from 'lucide-react';
import type { NodeType } from '@/types/workflow';
import { useWorkflowStore } from '@/lib/store/workflowStore';

interface NodeTypeConfig {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  iconColor: string;
}

const NODE_TYPES: NodeTypeConfig[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Entry point of the workflow',
    icon: <Play size={13} />,
    iconColor: '#d4d4d4',
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Human-assigned task or action',
    icon: <CheckSquare size={13} />,
    iconColor: '#a0a0a0',
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Requires manager/HR sign-off',
    icon: <ShieldCheck size={13} />,
    iconColor: '#c0c0c0',
  },
  {
    type: 'automated',
    label: 'Automated',
    description: 'System-triggered automation',
    icon: <Zap size={13} />,
    iconColor: '#b8b8b8',
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow completion marker',
    icon: <Square size={13} />,
    iconColor: '#6a6a6a',
  },
];

const TEMPLATES = [
  { id: 'onboarding', label: 'Employee Onboarding', description: 'Hire → Docs → Email → Approval → Done' },
  { id: 'leave', label: 'Leave Approval', description: 'Request → Review → Update → Notify → Done' },
];

const TAB_BTN = (active: boolean): React.CSSProperties => ({
  flex: 1,
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
  padding: '9px 4px',
  background: 'none', border: 'none',
  borderBottom: `1.5px solid ${active ? 'rgba(255,255,255,0.3)' : 'transparent'}`,
  color: active ? '#d0d0d0' : '#3a3a3a',
  fontSize: 10, fontWeight: 700, cursor: 'pointer',
  transition: 'all 0.18s',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.08em',
  fontFamily: "'Manrope', sans-serif",
});

export function NodeSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'nodes' | 'templates'>('nodes');
  const { loadTemplate, clearWorkflow } = useWorkflowStore();

  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('application/reactflow-type', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      style={{
        position: 'absolute', left: 0, top: 0, height: '100%',
        width: collapsed ? 52 : 270,
        background: '#0e0e0e',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', flexDirection: 'column',
        zIndex: 50,
        transition: 'width 0.22s ease',
        overflow: 'hidden',
        fontFamily: "'Manrope', sans-serif",
      }}
    >
      <div style={{
        padding: collapsed ? '12px 8px' : '13px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        {!collapsed && (
          <span style={{ fontSize: 9, fontWeight: 700, color: '#333', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Components
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 6, width: 26, height: 26,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#3a3a3a',
            marginLeft: collapsed ? 'auto' : 0, flexShrink: 0,
          }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>

      {!collapsed && (
        <>
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
            <button style={TAB_BTN(activeTab === 'nodes')} onClick={() => setActiveTab('nodes')}>
              <Layers size={11} /> Nodes
            </button>
            <button style={TAB_BTN(activeTab === 'templates')} onClick={() => setActiveTab('templates')}>
              <Layout size={11} /> Templates
            </button>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
            {activeTab === 'nodes' && (
              <div>
                <p style={{ fontSize: 10, color: '#2e2e2e', marginBottom: 10, lineHeight: '1.55' }}>
                  Drag onto the canvas to build your workflow.
                </p>
                {NODE_TYPES.map((config) => (
                  <div
                    key={config.type}
                    draggable
                    onDragStart={(e) => handleDragStart(e, config.type)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 11,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 10, padding: '11px 12px', marginBottom: 7,
                      cursor: 'grab', transition: 'all 0.18s', userSelect: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                    }}
                  >
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, color: config.iconColor,
                    }}>
                      {config.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#c8c8c8' }}>{config.label}</div>
                      <div style={{ fontSize: 11, color: '#404040', marginTop: 2, lineHeight: '1.35' }}>{config.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'templates' && (
              <div>
                <p style={{ fontSize: 10, color: '#2e2e2e', marginBottom: 10, lineHeight: '1.55' }}>
                  Load a pre-built template to start quickly.
                </p>
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => loadTemplate(t.id)}
                    style={{
                      width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 9, padding: '10px', marginBottom: 6,
                      cursor: 'pointer', transition: 'all 0.18s', textAlign: 'left',
                      fontFamily: "'Manrope', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#b0b0b0' }}>{t.label}</div>
                    <div style={{ fontSize: 10, color: '#383838', marginTop: 2, lineHeight: '1.3' }}>{t.description}</div>
                  </button>
                ))}
                <button
                  onClick={clearWorkflow}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 9, padding: '8px', marginTop: 4,
                    cursor: 'pointer', color: '#3a3a3a', fontSize: 11, fontWeight: 600,
                    transition: 'all 0.18s', fontFamily: "'Manrope', sans-serif",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.color = '#888';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                    e.currentTarget.style.color = '#3a3a3a';
                  }}
                >
                  Clear Canvas
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {collapsed && (
        <div style={{ flex: 1, overflow: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          {NODE_TYPES.map((config) => (
            <div
              key={config.type}
              title={config.label}
              draggable
              onDragStart={(e) => handleDragStart(e, config.type)}
              style={{
                width: 36, height: 36, borderRadius: 9,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'grab', color: config.iconColor,
              }}
            >
              {config.icon}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
