'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import { useWorkflowStore } from '@/lib/store/workflowStore';
import { simulateWorkflow, validateWorkflow } from '@/lib/api/mockApi';
import type { ValidationError, SimulationLog } from '@/types/workflow';
import {
  X, Play, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Terminal, ChevronRight, Clock,
} from 'lucide-react';

const NODE_TYPE_SHADES: Record<string, string> = {
  start: '#d4d4d4',
  task: '#a0a0a0',
  approval: '#c0c0c0',
  automated: '#b8b8b8',
  end: '#6a6a6a',
};

/* Status visual config
   success  → green
   running  → yellow (currently processing)
   pending  → red/dim (not yet started)
   error    → red (failed)
*/
function StatusIcon({ status }: { status: string }) {
  if (status === 'success') return <CheckCircle2 size={14} color="#4ade80" />;
  if (status === 'error')   return <XCircle size={14} color="#f87171" />;
  if (status === 'running') return <Loader2 size={14} color="#facc15" style={{ animation: 'spin 0.8s linear infinite' }} />;
  // pending
  return <Clock size={12} color="#ef4444" style={{ opacity: 0.7 }} />;
}

const STATUS_BG: Record<string, string> = {
  success: 'rgba(74,222,128,0.06)',
  error:   'rgba(248,113,113,0.06)',
  running: 'rgba(250,204,21,0.06)',
  pending: 'rgba(239,68,68,0.04)',
};

const STATUS_BORDER: Record<string, string> = {
  success: 'rgba(74,222,128,0.14)',
  error:   'rgba(248,113,113,0.14)',
  running: 'rgba(250,204,21,0.2)',
  pending: 'rgba(239,68,68,0.1)',
};

const STATUS_MSG_COLOR: Record<string, string> = {
  success: '#6b7280',
  error:   '#fca5a5',
  running: '#fde68a',
  pending: '#4b1111',
};

function LogEntry({ log, index }: { log: SimulationLog; index: number }) {
  const shade = NODE_TYPE_SHADES[log.nodeType] || '#a0a0a0';
  const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

  return (
    <div
      className="animate-fade-in-up"
      style={{
        display: 'flex',
        gap: 12,
        padding: '10px 12px',
        marginBottom: 6,
        borderRadius: 8,
        background: STATUS_BG[log.status] || 'rgba(255,255,255,0.02)',
        border: `1px solid ${STATUS_BORDER[log.status] || 'rgba(255,255,255,0.05)'}`,
        animationDelay: `${index * 60}ms`,
        animationFillMode: 'both',
        fontFamily: "'Manrope', sans-serif",
        transition: 'background 0.3s ease, border-color 0.3s ease',
      }}
    >
      <div style={{
        width: 24, height: 24, borderRadius: '50%',
        background: 'rgba(0,0,0,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, marginTop: 1,
      }}>
        <StatusIcon status={log.status} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{
            fontSize: 9, fontWeight: 700, color: shade,
            textTransform: 'uppercase' as const, letterSpacing: '0.1em',
          }}>
            {log.nodeType}
          </span>
          {log.status !== 'pending' && (
            <span style={{ fontSize: 10, color: '#2e2e2e' }}>{time}</span>
          )}
          {log.status === 'pending' && (
            <span style={{ fontSize: 10, color: '#3a1a1a', fontStyle: 'italic' }}>waiting…</span>
          )}
          {log.duration && log.status === 'success' && (
            <span style={{ fontSize: 10, color: '#2e2e2e', marginLeft: 'auto' }}>{log.duration}ms</span>
          )}
          {log.status === 'running' && (
            <span style={{ fontSize: 10, color: '#78500a', marginLeft: 'auto', fontStyle: 'italic' }}>processing…</span>
          )}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: log.status === 'pending' ? '#4a1a1a' : '#d8d8d8', marginBottom: 2 }}>
          {log.nodeLabel}
        </div>
        {log.status !== 'pending' && (
          <div style={{ fontSize: 11, color: STATUS_MSG_COLOR[log.status] || '#555', lineHeight: '1.5' }}>
            {log.message}
          </div>
        )}
      </div>
    </div>
  );
}

function ValidationBanner({ errors }: { errors: ValidationError[] }) {
  if (errors.length === 0) return null;
  const hasError = errors.some((e) => e.type === 'error');

  return (
    <div style={{
      background: hasError ? 'rgba(248,113,113,0.06)' : 'rgba(250,204,21,0.05)',
      border: `1px solid ${hasError ? 'rgba(248,113,113,0.2)' : 'rgba(250,204,21,0.15)'}`,
      borderRadius: 8, padding: '11px 13px', marginBottom: 14,
      fontFamily: "'Manrope', sans-serif",
    }}>
      <div style={{
        fontSize: 11, fontWeight: 700,
        color: hasError ? '#f87171' : '#facc15',
        marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <AlertTriangle size={12} /> {hasError ? 'Validation Errors' : 'Warnings'}
      </div>
      {errors.map((e, i) => (
        <div key={i} style={{ fontSize: 12, color: '#555', display: 'flex', gap: 6, marginBottom: 3 }}>
          <ChevronRight size={11} style={{ marginTop: 2, flexShrink: 0, color: '#444' }} />
          {e.message}
        </div>
      ))}
    </div>
  );
}

// Displayed log may have 'pending' or 'running' as overrides
type DisplayLog = SimulationLog & { displayStatus: 'pending' | 'running' | 'success' | 'error' };

export function SandboxPanel() {
  const {
    nodes, edges, workflowName,
    isSandboxOpen, toggleSandbox,
    isSimulating, setSimulating,
    setSimulationLogs,
  } = useWorkflowStore();

  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [hasRun, setHasRun] = useState(false);
  const [displayLogs, setDisplayLogs] = useState<DisplayLog[]>([]);
  const streamTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up timers when panel closes
  useEffect(() => {
    if (!isSandboxOpen && streamTimer.current) {
      clearTimeout(streamTimer.current);
    }
  }, [isSandboxOpen]);

  const handleSimulate = useCallback(async () => {
    // Cancel any running stream
    if (streamTimer.current) clearTimeout(streamTimer.current);

    const payload = {
      name: workflowName,
      nodes: nodes.map((n) => ({ id: n.id, type: n.data.nodeType, data: n.data, position: n.position })),
      edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
    };

    const errors = validateWorkflow(payload);
    setValidationErrors(errors);
    if (errors.some((e) => e.type === 'error')) return;

    setSimulating(true);
    setSimulationLogs([]);
    setDisplayLogs([]);
    setHasRun(false);

    try {
      const logs = await simulateWorkflow(payload);
      setSimulationLogs(logs);

      // Seed all as 'pending' immediately so they appear red
      const pending: DisplayLog[] = logs.map((l) => ({ ...l, displayStatus: 'pending' as const }));
      setDisplayLogs(pending);

      // Stream each one: pending → running (yellow) → success/error (green/red)
      let i = 0;
      const runNext = () => {
        if (i >= logs.length) {
          setHasRun(true);
          setSimulating(false);
          return;
        }

        const currentIndex = i;
        // Mark current as 'running'
        setDisplayLogs((prev) =>
          prev.map((l, idx) =>
            idx === currentIndex ? { ...l, displayStatus: 'running' } : l
          )
        );

        // After the node's simulated duration, mark it done
        streamTimer.current = setTimeout(() => {
          setDisplayLogs((prev) =>
            prev.map((l, idx) =>
              idx === currentIndex
                ? { ...l, displayStatus: logs[currentIndex].status as 'success' | 'error' }
                : l
            )
          );
          i++;
          // Short gap between nodes
          streamTimer.current = setTimeout(runNext, 180);
        }, Math.min(logs[currentIndex].duration || 600, 900));
      };

      runNext();
    } catch {
      setSimulating(false);
    }
  }, [nodes, edges, workflowName, setSimulating, setSimulationLogs]);

  if (!isSandboxOpen) return null;

  const successCount = displayLogs.filter((l) => l.displayStatus === 'success').length;
  const errorCount   = displayLogs.filter((l) => l.displayStatus === 'error').length;
  const pendingCount = displayLogs.filter((l) => l.displayStatus === 'pending' || l.displayStatus === 'running').length;

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        zIndex: 200, padding: '24px',
        fontFamily: "'Manrope', sans-serif",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) toggleSandbox(); }}
    >
      <div
        className="animate-fade-in-up"
        style={{
          width: '100%', maxWidth: 720, maxHeight: '82vh',
          background: '#0c0c0c',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 32px 100px rgba(0,0,0,0.9)',
        }}
      >
        <div style={{
          padding: '16px 22px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0, background: 'rgba(255,255,255,0.01)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Terminal size={14} color="#888" />
            </div>
            <div>
              <div style={{ fontSize: 9, color: '#555', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Simulation Sandbox
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#f0f0f0' }}>{workflowName}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {displayLogs.length > 0 && (
              <div style={{ display: 'flex', gap: 5 }}>
                {successCount > 0 && (
                  <span style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    fontSize: 11, color: '#4ade80', fontWeight: 700,
                    background: 'rgba(74,222,128,0.08)',
                    border: '1px solid rgba(74,222,128,0.2)',
                    borderRadius: 6, padding: '3px 10px',
                  }}>
                    <CheckCircle2 size={11} /> {successCount}
                  </span>
                )}
                {pendingCount > 0 && (
                  <span style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    fontSize: 11, color: '#facc15', fontWeight: 700,
                    background: 'rgba(250,204,21,0.08)',
                    border: '1px solid rgba(250,204,21,0.2)',
                    borderRadius: 6, padding: '3px 10px',
                  }}>
                    <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} /> {pendingCount}
                  </span>
                )}
                {errorCount > 0 && (
                  <span style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    fontSize: 11, color: '#f87171', fontWeight: 700,
                    background: 'rgba(248,113,113,0.08)',
                    border: '1px solid rgba(248,113,113,0.2)',
                    borderRadius: 6, padding: '3px 10px',
                  }}>
                    <XCircle size={11} /> {errorCount}
                  </span>
                )}
              </div>
            )}

            <button
              onClick={handleSimulate}
              disabled={isSimulating}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                background: isSimulating ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.09)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8, padding: '8px 16px',
                color: isSimulating ? '#333' : '#f0f0f0',
                fontSize: 12, fontWeight: 700, cursor: isSimulating ? 'not-allowed' : 'pointer',
                transition: 'all 0.18s', fontFamily: "'Manrope', sans-serif",
              }}
            >
              {isSimulating
                ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Running…</>
                : <><Play size={12} fill="currentColor" /> Run Simulation</>
              }
            </button>
            <button
              onClick={toggleSandbox}
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 7, width: 30, height: 30,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#4a4a4a',
              }}
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '18px 22px' }}>
          <ValidationBanner errors={validationErrors} />

          {displayLogs.length === 0 && !isSimulating && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 10, padding: '44px 0',
              textAlign: 'center', fontFamily: "'Manrope', sans-serif",
            }}>
              <div style={{
                width: 50, height: 50, borderRadius: '50%',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Play size={20} color="#333" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#3a3a3a', marginBottom: 6 }}>
                  Ready to Simulate
                </div>
                <div style={{ fontSize: 12, color: '#262626', lineHeight: '1.6' }}>
                  Click &ldquo;Run Simulation&rdquo; to execute your workflow step-by-step<br />
                  and see a live execution timeline.
                </div>
              </div>
            </div>
          )}

          {displayLogs.length > 0 && (
            <div>
              <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  fontSize: 10, fontWeight: 700, color: '#2e2e2e',
                  textTransform: 'uppercase', letterSpacing: '0.07em',
                  fontFamily: "'Manrope', sans-serif",
                }}>
                  Execution Log — {displayLogs.length} steps
                </div>
                <div style={{ height: 1, flex: 1, background: 'rgba(255,255,255,0.04)' }} />
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: '#4ade80', fontWeight: 600 }}>
                    <CheckCircle2 size={9} /> Done
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: '#facc15', fontWeight: 600 }}>
                    <Loader2 size={9} /> Active
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 9, color: '#ef4444', fontWeight: 600 }}>
                    <Clock size={9} /> Waiting
                  </span>
                </div>
              </div>

              {displayLogs.map((log, i) => (
                <LogEntry
                  key={log.id}
                  log={{ ...log, status: log.displayStatus }}
                  index={i}
                />
              ))}

              {hasRun && (
                <div style={{
                  marginTop: 14, padding: '10px 14px', borderRadius: 8,
                  background: errorCount > 0 ? 'rgba(248,113,113,0.05)' : 'rgba(74,222,128,0.05)',
                  border: `1px solid ${errorCount > 0 ? 'rgba(248,113,113,0.15)' : 'rgba(74,222,128,0.15)'}`,
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontFamily: "'Manrope', sans-serif",
                }}>
                  {errorCount > 0
                    ? <XCircle size={14} color="#f87171" />
                    : <CheckCircle2 size={14} color="#4ade80" />
                  }
                  <span style={{ fontSize: 12, fontWeight: 600, color: errorCount > 0 ? '#f87171' : '#4ade80' }}>
                    {errorCount > 0
                      ? `Simulation completed with ${errorCount} error${errorCount > 1 ? 's' : ''}.`
                      : `All ${successCount} steps completed successfully.`
                    }
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
