'use client';
import { useState } from 'react';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { useProjectsStore } from '@/lib/store/projectsStore';
import { Play, Download, GitBranch, Pencil, Check, FolderOpen, CheckCircle2, Hash } from 'lucide-react';

export function TopBar() {
  const { workflowName, setWorkflowName, toggleSandbox, isDirty, nodes, edges } = useWorkflowStore();
  const { activeProjectId, openPanel, saveProject, updateProjectMeta } = useProjectsStore();
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState(workflowName);
  const [justSaved, setJustSaved] = useState(false);

  const handleNameSubmit = () => {
    if (editName.trim()) {
      const newName = editName.trim();
      setWorkflowName(newName);
      updateProjectMeta(activeProjectId, { name: newName });
    }
    setIsEditingName(false);
  };

  const handleSave = () => {
    saveProject(activeProjectId, workflowName, nodes, edges);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div
      style={{
        height: 52,
        background: '#080808',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 18px',
        gap: 14,
        flexShrink: 0,
        zIndex: 200,
        position: 'relative',
        fontFamily: "'Manrope', sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 7,
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <GitBranch size={13} color="#d0d0d0" />
        </div>
        <span style={{ fontSize: 14, fontWeight: 800, color: '#f0f0f0', letterSpacing: '-0.03em' }}>
          HR<span style={{ color: '#555' }}>Flow</span>
        </span>
      </div>

      <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.07)' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {isEditingName ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <input
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNameSubmit();
                if (e.key === 'Escape') setIsEditingName(false);
              }}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 6, padding: '5px 10px',
                color: '#f0f0f0', fontSize: 13, fontWeight: 600,
                outline: 'none', width: 200,
                fontFamily: "'Manrope', sans-serif",
              }}
            />
            <button
              onClick={handleNameSubmit}
              style={{
                background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 6, width: 26, height: 26, display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', color: '#c0c0c0',
              }}
            >
              <Check size={11} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => { setEditName(workflowName); setIsEditingName(true); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '3px 5px', borderRadius: 5,
              fontFamily: "'Manrope', sans-serif",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: '#d0d0d0' }}>{workflowName}</span>
            <Pencil size={10} color="#333" />
          </button>
        )}

        {isDirty && (
          <div
            style={{ width: 5, height: 5, borderRadius: '50%', background: '#555', flexShrink: 0 }}
            title="Unsaved changes"
          />
        )}
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 4,
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 6, padding: '3px 8px',
      }}>
        <Hash size={9} color="#333" />
        <code style={{ fontSize: 10, color: '#3a3a3a', fontFamily: "'JetBrains Mono', monospace" }}>
          {activeProjectId}
        </code>
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', gap: 10, marginRight: 4 }}>
          <span style={{ fontSize: 11, color: '#2e2e2e' }}>
            <span style={{ color: '#555', fontWeight: 700 }}>{nodes.length}</span> nodes
          </span>
          <span style={{ fontSize: 11, color: '#2e2e2e' }}>
            <span style={{ color: '#555', fontWeight: 700 }}>{edges.length}</span> edges
          </span>
        </div>

        <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.06)' }} />

        <button
          onClick={openPanel}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 7, padding: '6px 12px', color: '#666',
            fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.18s',
            fontFamily: "'Manrope', sans-serif",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
            e.currentTarget.style.color = '#c0c0c0';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.13)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
            e.currentTarget.style.color = '#666';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
          }}
        >
          <FolderOpen size={12} /> Projects
        </button>

        <button
          onClick={handleSave}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: justSaved ? 'rgba(74,222,128,0.08)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${justSaved ? 'rgba(74,222,128,0.22)' : 'rgba(255,255,255,0.08)'}`,
            borderRadius: 7, padding: '6px 12px',
            color: justSaved ? '#4ade80' : '#4a4a4a',
            fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
            fontFamily: "'Manrope', sans-serif",
          }}
          onMouseEnter={(e) => {
            if (!justSaved) {
              e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
              e.currentTarget.style.color = '#c0c0c0';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.13)';
            }
          }}
          onMouseLeave={(e) => {
            if (!justSaved) {
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              e.currentTarget.style.color = '#4a4a4a';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
            }
          }}
        >
          {justSaved ? <><CheckCircle2 size={12} /> Saved</> : <><Download size={12} /> Save</>}
        </button>

        <button
          onClick={toggleSandbox}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: 7, padding: '7px 15px',
            color: '#f0f0f0', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            transition: 'all 0.18s', letterSpacing: '-0.01em',
            fontFamily: "'Manrope', sans-serif",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.16)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
          }}
        >
          <Play size={11} fill="currentColor" /> Test Workflow
        </button>
      </div>
    </div>
  );
}
