import type { AutomationAction, WorkflowPayload, SimulationLog, ValidationError } from '@/types/workflow';
import { v4 as uuidv4 } from 'uuid';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const AUTOMATION_ACTIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    description: 'Sends a templated email to a recipient',
    params: [
      { key: 'to', label: 'Recipient', type: 'text' },
      { key: 'template', label: 'Email Template', type: 'select', options: ['welcome', 'leave_approved', 'leave_rejected', 'task_assigned', 'reminder', 'offboarding'] },
    ],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    description: 'Auto-generates a document from a template',
    params: [
      { key: 'template', label: 'Document Template', type: 'select', options: ['offer_letter', 'nda', 'exit_letter', 'policy_ack'] },
      { key: 'output', label: 'Output Format', type: 'select', options: ['pdf', 'docx'] },
    ],
  },
  {
    id: 'update_record',
    label: 'Update Record',
    description: 'Updates an HRIS record field',
    params: [
      { key: 'record', label: 'Record Type', type: 'select', options: ['employee_status', 'leave_balance', 'payroll', 'benefits'] },
      { key: 'value', label: 'New Value', type: 'text' },
    ],
  },
  {
    id: 'trigger_webhook',
    label: 'Trigger Webhook',
    description: 'Calls an external system via HTTP webhook',
    params: [
      { key: 'url', label: 'Webhook URL', type: 'text' },
      { key: 'method', label: 'HTTP Method', type: 'select', options: ['POST', 'PUT', 'PATCH'] },
    ],
  },
  {
    id: 'slack_notification',
    label: 'Slack Notification',
    description: 'Posts a message to a Slack channel',
    params: [
      { key: 'channel', label: 'Channel', type: 'text' },
      { key: 'message', label: 'Message Template', type: 'select', options: ['task_complete', 'approval_needed', 'workflow_done'] },
    ],
  },
  {
    id: 'schedule_meeting',
    label: 'Schedule Meeting',
    description: 'Creates a calendar invite for stakeholders',
    params: [
      { key: 'attendees', label: 'Attendees', type: 'text' },
      { key: 'type', label: 'Meeting Type', type: 'select', options: ['onboarding_intro', '30_day_checkin', 'exit_interview'] },
    ],
  },
];

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return AUTOMATION_ACTIONS;
}

export function validateWorkflow(payload: WorkflowPayload): ValidationError[] {
  const errors: ValidationError[] = [];
  const { nodes, edges } = payload;

  if (nodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow has no nodes.' });
    return errors;
  }

  const startNodes = nodes.filter((n) => n.type === 'start');
  const endNodes = nodes.filter((n) => n.type === 'end');

  if (startNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have at least one Start node.' });
  }
  if (startNodes.length > 1) {
    errors.push({ type: 'warning', message: 'Multiple Start nodes detected. Only one is recommended.' });
  }
  if (endNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have at least one End node.' });
  }

  const connectedNodeIds = new Set([...edges.map((e) => e.source), ...edges.map((e) => e.target)]);
  const orphanNodes = nodes.filter((n) => !connectedNodeIds.has(n.id) && nodes.length > 1);
  orphanNodes.forEach((n) => {
    errors.push({ type: 'warning', message: `Node "${n.data.label}" is not connected to any other node.`, nodeId: n.id });
  });

  const adjList: Record<string, string[]> = {};
  nodes.forEach((n) => { adjList[n.id] = []; });
  edges.forEach((e) => { adjList[e.source]?.push(e.target); });

  const visited = new Set<string>();
  const recStack = new Set<string>();
  const hasCycle = (nodeId: string): boolean => {
    visited.add(nodeId);
    recStack.add(nodeId);
    for (const neighbor of adjList[nodeId] || []) {
      if (!visited.has(neighbor) && hasCycle(neighbor)) return true;
      if (recStack.has(neighbor)) return true;
    }
    recStack.delete(nodeId);
    return false;
  };

  for (const node of nodes) {
    if (!visited.has(node.id) && hasCycle(node.id)) {
      errors.push({ type: 'error', message: 'Workflow contains a cycle, which is not allowed.' });
      break;
    }
  }

  return errors;
}

const NODE_MESSAGES: Record<string, (label: string, data: Record<string, unknown>) => string> = {
  start: (label) => `Workflow initiated at "${label}".`,
  task: (label, data) => `Task "${label}" assigned to ${data.assignee || 'unassigned'}. Due: ${data.dueDate || 'TBD'}.`,
  approval: (label, data) => `Approval request sent to ${data.approverRole || 'Manager'} for "${label}". Auto-approve in ${data.autoApproveThreshold || 0} day(s).`,
  automated: (label, data) => `Executing automated action: ${data.action || 'unknown'} for step "${label}".`,
  end: (label, data) => `${data.endMessage || 'Workflow completed.'} Summary: ${data.summaryFlag ? 'Enabled' : 'Disabled'}.`,
};

export async function simulateWorkflow(payload: WorkflowPayload): Promise<SimulationLog[]> {
  await delay(400);

  const { nodes, edges } = payload;

  if (nodes.length === 0) return [];

  const adj: Record<string, string[]> = {};
  nodes.forEach((n) => { adj[n.id] = []; });
  edges.forEach((e) => { adj[e.source]?.push(e.target); });

  const inDegree: Record<string, number> = {};
  nodes.forEach((n) => { inDegree[n.id] = 0; });
  edges.forEach((e) => { inDegree[e.target] = (inDegree[e.target] || 0) + 1; });

  const queue: string[] = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
  const order: string[] = [];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);
    order.push(nodeId);
    for (const neighbor of adj[nodeId] || []) {
      inDegree[neighbor] = (inDegree[neighbor] || 1) - 1;
      if (inDegree[neighbor] === 0) queue.push(neighbor);
    }
  }

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const logs: SimulationLog[] = [];
  let time = new Date();

  for (const nodeId of order) {
    const node = nodeMap[nodeId];
    if (!node) continue;

    const duration = Math.floor(Math.random() * 600) + 300;
    const messageFn = NODE_MESSAGES[node.type] || ((label: string) => `Processing "${label}".`);
    const hasError = node.type === 'approval' && Math.random() < 0.05;

    logs.push({
      id: uuidv4(),
      nodeId: node.id,
      nodeType: node.type,
      nodeLabel: node.data.label,
      status: hasError ? 'error' : 'success',
      message: hasError
        ? `Approval for "${node.data.label}" timed out. Escalating to HRBP.`
        : messageFn(node.data.label, node.data as Record<string, unknown>),
      timestamp: time.toISOString(),
      duration,
    });

    time = new Date(time.getTime() + duration + Math.floor(Math.random() * 300));
  }

  return logs;
}

