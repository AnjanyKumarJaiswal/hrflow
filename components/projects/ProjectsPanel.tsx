'use client';
import { useState, useMemo } from 'react';
import { useProjectsStore } from '@/lib/store/projectsStore';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import type { Project } from '@/types/workflow';
import {
  X, Plus, Search, FolderOpen, Trash2, Copy,
  GitBranch, Clock, Tag, ChevronRight, PenLine,
  CheckCircle2, AlertCircle, Hash,
} from 'lucide-react';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const NODE_TYPE_DOTS: Record<string, string> = {
  start: '#d4d4d4', task: '#a0a0a0', approval: '#c0c0c0',
  automated: '#b8b8b8', end: '#6a6a6a',
};

function CreateModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, desc: string) => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 400,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="animate-fade-in-up"
        style={{
          background: '#111', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 14, padding: '28px 28px 24px', width: 440,
          boxShadow: '0 32px 80px rgba(0,0,0,0.85)',
          fontFamily: "'Manrope', sans-serif",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Plus size={15} color="#c0c0c0" />
          </div>
          <div>
            <div style={{ fontSize: 9, color: '#444', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>New</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#f0f0f0' }}>Create Workflow</div>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            Workflow Name *
          </label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) onCreate(name.trim(), desc); if (e.key === 'Escape') onClose(); }}
            placeholder="e.g. Performance Review Workflow"
            style={{
              width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8, padding: '9px 12px', color: '#f0f0f0', fontSize: 13,
              outline: 'none', fontFamily: "'Manrope', sans-serif",
            }}
          />
        </div>
        <div style={{ marginBottom: 22 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            Description (optional)
          </label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="What does this workflow do?"
            rows={2}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, padding: '9px 12px', color: '#f0f0f0', fontSize: 13,
              outline: 'none', resize: 'none', fontFamily: "'Manrope', sans-serif",
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '9px', background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8,
              color: '#555', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              fontFamily: "'Manrope', sans-serif",
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => { if (name.trim()) onCreate(name.trim(), desc); }}
            disabled={!name.trim()}
            style={{
              flex: 2, padding: '9px', background: name.trim() ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${name.trim() ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)'}`,
              borderRadius: 8, color: name.trim() ? '#f0f0f0' : '#333',
              fontSize: 12, fontWeight: 700, cursor: name.trim() ? 'pointer' : 'not-allowed',
              fontFamily: "'Manrope', sans-serif", transition: 'all 0.18s',
            }}
          >
            Create Workflow
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({
  project, isActive, onLoad, onDuplicate, onDelete,
}: {
  project: Project; isActive: boolean;
  onLoad: () => void; onDuplicate: () => void; onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const uniqueTypes = [...new Set(project.nodes.map((n) => n.type))];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setConfirmDelete(false); }}
      style={{
        background: isActive ? 'rgba(255,255,255,0.06)' : hovered ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isActive ? 'rgba(255,255,255,0.18)' : hovered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.06)'}`,
        borderRadius: 11, padding: '14px 16px', marginBottom: 8,
        cursor: 'pointer', transition: 'all 0.18s',
        fontFamily: "'Manrope', sans-serif",
        position: 'relative',
      }}
      onClick={onLoad}
    >
      {isActive && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          display: 'flex', alignItems: 'center', gap: 4,
          fontSize: 9, fontWeight: 700, color: '#c0c0c0', textTransform: 'uppercase', letterSpacing: '0.08em',
          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 5, padding: '2px 7px',
        }}>
          <CheckCircle2 size={9} /> Active
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8, paddingRight: isActive ? 70 : 0 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 9, flexShrink: 0,
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FolderOpen size={15} color={isActive ? '#e0e0e0' : '#666'} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: isActive ? '#f0f0f0' : '#c0c0c0', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {project.name}
          </div>
          {project.description && (
            <div style={{ fontSize: 11, color: '#404040', lineHeight: '1.4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {project.description}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
        <Hash size={10} color="#333" />
        <code style={{ fontSize: 10, color: '#333', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.02em' }}>
          {project.id}
        </code>
      </div>

      {uniqueTypes.length > 0 && (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 10 }}>
          {uniqueTypes.map((t) => (
            <div key={t} title={t} style={{
              width: 7, height: 7, borderRadius: '50%',
              background: NODE_TYPE_DOTS[t] || '#888',
            }} />
          ))}
          <span style={{ fontSize: 10, color: '#3a3a3a', marginLeft: 4 }}>
            {project.nodeCount} node{project.nodeCount !== 1 ? 's' : ''} · {project.edgeCount} edge{project.edgeCount !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {project.nodeCount === 0 && (
        <div style={{ fontSize: 10, color: '#2e2e2e', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
          <AlertCircle size={9} /> Empty canvas
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#333' }}>
          <Clock size={9} /> Updated {timeAgo(project.updatedAt)}
        </div>

        {hovered && (
          <div
            style={{ display: 'flex', gap: 4 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onLoad}
              title="Open"
              style={actionBtn()}
            >
              <ChevronRight size={11} />
            </button>
            <button
              onClick={onDuplicate}
              title="Duplicate"
              style={actionBtn()}
            >
              <Copy size={11} />
            </button>
            {confirmDelete ? (
              <button
                onClick={onDelete}
                title="Confirm delete"
                style={{ ...actionBtn(), background: 'rgba(220,38,38,0.2)', borderColor: 'rgba(220,38,38,0.4)', color: '#f87171' }}
              >
                <Trash2 size={11} />
              </button>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                title="Delete (click again to confirm)"
                style={actionBtn()}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(220,38,38,0.12)'; e.currentTarget.style.color = '#f87171'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#555'; }}
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>
        )}
      </div>

      {project.tags && project.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 5, marginTop: 8, flexWrap: 'wrap' }}>
          {project.tags.map((tag) => (
            <span key={tag} style={{
              display: 'flex', alignItems: 'center', gap: 3,
              fontSize: 9, color: '#3a3a3a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 4, padding: '2px 6px',
            }}>
              <Tag size={8} /> {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function actionBtn(): React.CSSProperties {
  return {
    width: 26, height: 26, borderRadius: 6,
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: '#555', transition: 'all 0.15s',
  };
}

export function ProjectsPanel() {
  const {
    projects, activeProjectId, isPanelOpen,
    closePanel, createProject, saveProject,
    deleteProject, duplicateProject, setActiveProject,
  } = useProjectsStore();

  const {
    nodes, edges, workflowName,
    setWorkflowName,
    selectNode,
  } = useWorkflowStore();

  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return projects
      .filter((p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [projects, search]);

  if (!isPanelOpen) return null;

  const handleSave = () => {
    saveProject(activeProjectId, workflowName, nodes, edges);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleLoad = (project: Project) => {
    saveProject(activeProjectId, workflowName, nodes, edges);
    setActiveProject(project.id);
    setWorkflowName(project.name);

    const loadedNodes = project.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
    }));
    const loadedEdges = project.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1.5 },
    }));

    useWorkflowStore.setState({
      nodes: loadedNodes,
      edges: loadedEdges,
      selectedNodeId: null,
      isPanelOpen: false,
      isDirty: false,
    });

    selectNode(null);
    closePanel();
  };

  const handleCreate = (name: string, desc: string) => {
    saveProject(activeProjectId, workflowName, nodes, edges);
    const newProj = createProject(name, desc);
    setWorkflowName(newProj.name);
    useWorkflowStore.setState({ nodes: [], edges: [], selectedNodeId: null, isPanelOpen: false, isDirty: false });
    setShowCreate(false);
    closePanel();
  };

  const handleDuplicate = (project: Project) => {
    duplicateProject(project.id);
  };

  const handleDelete = (project: Project) => {
    if (project.id === activeProjectId) {
      const others = projects.filter((p) => p.id !== project.id);
      if (others.length > 0) handleLoad(others[0]);
    }
    deleteProject(project.id);
  };

  return (
    <>
      <div
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(3px)', zIndex: 300,
        }}
        onClick={closePanel}
      />

      <div
        className="animate-slide-in-right"
        style={{
          position: 'fixed', top: 0, right: 0, height: '100%', width: 440,
          background: '#0c0c0c', borderLeft: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', flexDirection: 'column', zIndex: 350,
          boxShadow: '-24px 0 80px rgba(0,0,0,0.7)',
          fontFamily: "'Manrope', sans-serif",
        }}
      >
        <div style={{
          padding: '18px 20px 14px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GitBranch size={15} color="#c0c0c0" />
            </div>
            <div>
              <div style={{ fontSize: 9, color: '#444', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Workspace</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#f0f0f0' }}>Workflows</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 7 }}>
            <button
                onClick={handleSave}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: justSaved ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${justSaved ? 'rgba(74,222,128,0.25)' : 'rgba(255,255,255,0.09)'}`,
                  borderRadius: 7, padding: '6px 11px',
                  color: justSaved ? '#4ade80' : '#888', fontSize: 11, fontWeight: 700,
                  cursor: 'pointer', transition: 'all 0.2s',
                  fontFamily: "'Manrope', sans-serif",
                }}
              >
                {justSaved ? <><CheckCircle2 size={11} /> Saved!</> : <><PenLine size={11} /> Save</>}
              </button>
              <button
                onClick={() => setShowCreate(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: 7, padding: '6px 11px',
                  color: '#d0d0d0', fontSize: 11, fontWeight: 700, cursor: 'pointer',
                  transition: 'all 0.18s', fontFamily: "'Manrope', sans-serif",
                }}
              >
                <Plus size={11} /> New
              </button>
              <button
                onClick={closePanel}
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 7, width: 30, height: 30, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', color: '#444',
                }}
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <Search size={12} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#3a3a3a', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or tag…"
              style={{
                width: '100%', background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8,
                padding: '8px 10px 8px 30px', color: '#d0d0d0', fontSize: 12,
                outline: 'none', fontFamily: "'Manrope', sans-serif",
              }}
            />
          </div>
        </div>

        <div style={{
          padding: '9px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)',
          display: 'flex', gap: 16, flexShrink: 0,
          background: 'rgba(255,255,255,0.01)',
        }}>
          <span style={{ fontSize: 10, color: '#333', fontWeight: 600 }}>
            <span style={{ color: '#666' }}>{projects.length}</span> total
          </span>
          <span style={{ fontSize: 10, color: '#333', fontWeight: 600 }}>
            <span style={{ color: '#666' }}>{filtered.length}</span> shown
          </span>
          <span style={{ fontSize: 10, color: '#333', fontWeight: 600 }}>
            Active: <span style={{ color: '#888', fontFamily: "'JetBrains Mono', monospace" }}>{activeProjectId}</span>
          </span>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#2e2e2e' }}>
              <FolderOpen size={28} style={{ marginBottom: 10, opacity: 0.3 }} />
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: '#333' }}>No workflows found</div>
              <div style={{ fontSize: 11 }}>{search ? 'Try a different search term.' : 'Create your first workflow above.'}</div>
            </div>
          ) : (
            filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isActive={project.id === activeProjectId}
                onLoad={() => handleLoad(project)}
                onDuplicate={() => handleDuplicate(project)}
                onDelete={() => handleDelete(project)}
              />
            ))
          )}
        </div>

        <div style={{
          padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0, background: 'rgba(255,255,255,0.01)',
        }}>
          <div style={{ fontSize: 10, color: '#2a2a2a', textAlign: 'center', fontFamily: "'Manrope', sans-serif" }}>
            Workflows are auto-saved to your browser • Project IDs are permanent
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </>
  );
}
