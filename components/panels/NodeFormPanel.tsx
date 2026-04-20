'use client';
import { useEffect, useState } from 'react';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { getAutomations, AUTOMATION_ACTIONS } from '@/lib/api/mockApi';
import type { AutomationAction, CustomField, NodeData } from '@/types/workflow';
import { X, Trash2, Plus, ChevronDown } from 'lucide-react';

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 7,
  padding: '8px 11px',
  color: '#f0f0f0',
  fontSize: 13,
  outline: 'none',
  transition: 'border-color 0.2s',
  fontFamily: "'Manrope', sans-serif",
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10,
  fontWeight: 600,
  color: '#555',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.08em',
  marginBottom: 6,
  fontFamily: "'Manrope', sans-serif",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = 'text' }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={inputStyle}
    />
  );
}

function Select({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...inputStyle, appearance: 'none', paddingRight: 30, cursor: 'pointer' }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} style={{ background: '#111' }}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={13} style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', color: '#4a4a4a', pointerEvents: 'none' }} />
    </div>
  );
}

function StartForm({ data, onChange }: { data: NodeData; onChange: (d: Partial<NodeData>) => void }) {
  return (
    <>
      <Field label="Title">
        <Input value={data.label} onChange={(v) => onChange({ label: v })} placeholder="Workflow start name" />
      </Field>
      <Field label="Metadata (optional)">
        <Input value={data.meta || ''} onChange={(v) => onChange({ meta: v })} placeholder="e.g. Day 0, triggered on hire" />
      </Field>
    </>
  );
}

function TaskForm({ data, onChange }: { data: NodeData; onChange: (d: Partial<NodeData>) => void }) {
  const fields = data.customFields || [];

  const addField = () => { onChange({ customFields: [...fields, { key: '', value: '' }] }); };
  const updateField = (i: number, patch: Partial<CustomField>) => {
    onChange({ customFields: fields.map((f, idx) => idx === i ? { ...f, ...patch } : f) });
  };
  const removeField = (i: number) => { onChange({ customFields: fields.filter((_, idx) => idx !== i) }); };

  return (
    <>
      <Field label="Title">
        <Input value={data.label} onChange={(v) => onChange({ label: v })} placeholder="Task name" />
      </Field>
      <Field label="Description">
        <textarea
          value={data.description || ''}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Describe what needs to be done..."
          rows={3}
          style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.5' }}
        />
      </Field>
      <Field label="Assignee">
        <Select
          value={data.assignee || ''}
          onChange={(v) => onChange({ assignee: v })}
          options={[
            { value: '', label: '— Select assignee —' },
            { value: 'HR Coordinator', label: 'HR Coordinator' },
            { value: 'Hiring Manager', label: 'Hiring Manager' },
            { value: 'IT Admin', label: 'IT Admin' },
            { value: 'Finance', label: 'Finance' },
            { value: 'Legal', label: 'Legal' },
            { value: 'Employee', label: 'Employee (Self)' },
          ]}
        />
      </Field>
      <Field label="Due Date">
        <Input type="date" value={data.dueDate || ''} onChange={(v) => onChange({ dueDate: v })} />
      </Field>
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ ...labelStyle, marginBottom: 0 }}>Custom Fields</span>
          <button
            onClick={addField}
            style={{
              display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#a0a0a0',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontFamily: "'Manrope', sans-serif",
            }}
          >
            <Plus size={10} /> Add Field
          </button>
        </div>
        {fields.map((f, i) => (
          <div key={i} style={{ display: 'flex', gap: 5, marginBottom: 5 }}>
            <input value={f.key} onChange={(e) => updateField(i, { key: e.target.value })} placeholder="Key" style={{ ...inputStyle, flex: 1 }} />
            <input value={f.value} onChange={(e) => updateField(i, { value: e.target.value })} placeholder="Value" style={{ ...inputStyle, flex: 1 }} />
            <button
              onClick={() => removeField(i)}
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 6, padding: '0 8px', cursor: 'pointer', color: '#555',
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function ApprovalForm({ data, onChange }: { data: NodeData; onChange: (d: Partial<NodeData>) => void }) {
  return (
    <>
      <Field label="Title">
        <Input value={data.label} onChange={(v) => onChange({ label: v })} placeholder="Approval step name" />
      </Field>
      <Field label="Approver Role">
        <Select
          value={data.approverRole || 'Manager'}
          onChange={(v) => onChange({ approverRole: v })}
          options={[
            { value: 'Manager', label: 'Direct Manager' },
            { value: 'HRBP', label: 'HR Business Partner' },
            { value: 'Director', label: 'Director' },
            { value: 'VP', label: 'VP / C-Suite' },
            { value: 'Legal', label: 'Legal Counsel' },
            { value: 'Finance', label: 'Finance Lead' },
          ]}
        />
      </Field>
      <Field label="Auto-Approve Threshold (days)">
        <Input
          type="number"
          value={String(data.autoApproveThreshold ?? 0)}
          onChange={(v) => onChange({ autoApproveThreshold: Math.max(0, parseInt(v) || 0) })}
          placeholder="0 = manual only"
        />
        <div style={{ fontSize: 11, color: '#3a3a3a', marginTop: 5, lineHeight: '1.5', fontFamily: "'Manrope', sans-serif" }}>
          Set to 0 to require manual action. A value &gt; 0 auto-approves after N days of inactivity.
        </div>
      </Field>
    </>
  );
}

function AutomatedForm({ data, onChange }: { data: NodeData; onChange: (d: Partial<NodeData>) => void }) {
  const [actions, setActions] = useState<AutomationAction[]>(AUTOMATION_ACTIONS);
  const selectedAction = actions.find((a) => a.id === data.action);
  const params = data.actionParams || {};

  useEffect(() => { getAutomations().then(setActions); }, []);

  const handleActionChange = (actionId: string) => {
    const action = actions.find((a) => a.id === actionId);
    const defaultParams: Record<string, string> = {};
    action?.params.forEach((p) => { defaultParams[p.key] = params[p.key] || ''; });
    onChange({ action: actionId, actionParams: defaultParams });
  };

  const handleParamChange = (key: string, value: string) => {
    onChange({ actionParams: { ...params, [key]: value } });
  };

  return (
    <>
      <Field label="Title">
        <Input value={data.label} onChange={(v) => onChange({ label: v })} placeholder="Step name" />
      </Field>
      <Field label="Action">
        <Select
          value={data.action || 'send_email'}
          onChange={handleActionChange}
          options={actions.map((a) => ({ value: a.id, label: a.label }))}
        />
        {selectedAction && (
          <div style={{ fontSize: 11, color: '#3a3a3a', marginTop: 5, lineHeight: '1.5', fontFamily: "'Manrope', sans-serif" }}>
            {selectedAction.description}
          </div>
        )}
      </Field>
      {selectedAction?.params.map((param) => (
        <Field key={param.key} label={param.label}>
          {param.type === 'select' && param.options ? (
            <Select
              value={params[param.key] || ''}
              onChange={(v) => handleParamChange(param.key, v)}
              options={[{ value: '', label: '— Select —' }, ...param.options.map((o) => ({ value: o, label: o }))]}
            />
          ) : (
            <Input
              type={param.type === 'email' ? 'email' : 'text'}
              value={params[param.key] || ''}
              onChange={(v) => handleParamChange(param.key, v)}
              placeholder={param.label}
            />
          )}
        </Field>
      ))}
    </>
  );
}

function EndForm({ data, onChange }: { data: NodeData; onChange: (d: Partial<NodeData>) => void }) {
  return (
    <>
      <Field label="Title">
        <Input value={data.label} onChange={(v) => onChange({ label: v })} placeholder="End node label" />
      </Field>
      <Field label="End Message">
        <textarea
          value={data.endMessage || ''}
          onChange={(e) => onChange({ endMessage: e.target.value })}
          placeholder="Message shown at workflow completion"
          rows={3}
          style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.5' }}
        />
      </Field>
      <Field label="Generate Summary">
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div
            onClick={() => onChange({ summaryFlag: !data.summaryFlag })}
            style={{
              width: 38, height: 21, borderRadius: 11,
              background: data.summaryFlag ? '#d4d4d4' : 'rgba(255,255,255,0.08)',
              position: 'relative', transition: 'background 0.2s', cursor: 'pointer', flexShrink: 0,
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{
              position: 'absolute', top: 2.5, left: data.summaryFlag ? 19 : 2.5,
              width: 14, height: 14, borderRadius: '50%',
              background: data.summaryFlag ? '#111' : '#555',
              transition: 'left 0.2s',
            }} />
          </div>
          <span style={{ fontSize: 13, color: '#666', fontFamily: "'Manrope', sans-serif" }}>
            {data.summaryFlag ? 'Summary enabled' : 'No summary'}
          </span>
        </label>
      </Field>
    </>
  );
}

const NODE_TYPE_LABELS: Record<string, string> = {
  start: 'Start Node', task: 'Task Node', approval: 'Approval Node', automated: 'Automated Step', end: 'End Node',
};

export function NodeFormPanel() {
  const { nodes, selectedNodeId, isPanelOpen, selectNode, updateNodeData, deleteNode } = useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!isPanelOpen || !selectedNode) return null;

  const nodeData = selectedNode.data as NodeData;
  const nodeType = nodeData.nodeType;

  const handleChange = (data: Partial<NodeData>) => { updateNodeData(selectedNode.id, data); };

  return (
    <div
      className="animate-slide-in-right"
      style={{
        position: 'absolute',
        right: 0, top: 0, height: '100%', width: 300,
        background: '#0e0e0e',
        borderLeft: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', flexDirection: 'column',
        zIndex: 100, overflow: 'hidden',
        fontFamily: "'Manrope', sans-serif",
      }}
    >
      <div style={{
        padding: '14px 18px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, background: 'rgba(255,255,255,0.01)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 3, height: 22, background: 'rgba(255,255,255,0.2)', borderRadius: 2 }} />
          <div>
            <div style={{ fontSize: 9, color: '#555', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Configure
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f0f0f0' }}>
              {NODE_TYPE_LABELS[nodeType] || 'Node'}
            </div>
          </div>
        </div>
        <button
          onClick={() => selectNode(null)}
          style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 7, width: 28, height: 28, display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', color: '#4a4a4a',
          }}
        >
          <X size={13} />
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '18px' }}>
        {nodeType === 'start' && <StartForm data={nodeData} onChange={handleChange} />}
        {nodeType === 'task' && <TaskForm data={nodeData} onChange={handleChange} />}
        {nodeType === 'approval' && <ApprovalForm data={nodeData} onChange={handleChange} />}
        {nodeType === 'automated' && <AutomatedForm data={nodeData} onChange={handleChange} />}
        {nodeType === 'end' && <EndForm data={nodeData} onChange={handleChange} />}
      </div>

      <div style={{ padding: '14px 18px', borderTop: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
        <button
          onClick={() => deleteNode(selectedNode.id)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '9px', color: '#555', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            transition: 'all 0.18s', fontFamily: "'Manrope', sans-serif",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(220,38,38,0.12)';
            e.currentTarget.style.color = '#f87171';
            e.currentTarget.style.borderColor = 'rgba(220,38,38,0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
            e.currentTarget.style.color = '#555';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
          }}
        >
          <Trash2 size={13} /> Delete Node
        </button>
      </div>
    </div>
  );
}
