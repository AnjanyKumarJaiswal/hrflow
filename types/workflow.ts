export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface CustomField {
  key: string;
  value: string;
}

export interface NodeData extends Record<string, unknown> {
  label: string;
  nodeType: NodeType;
  color: string;
  meta?: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  customFields?: CustomField[];
  approverRole?: string;
  autoApproveThreshold?: number;
  action?: string;
  actionParams?: Record<string, string>;
  endMessage?: string;
  summaryFlag?: boolean;
}

export interface AutomationAction {
  id: string;
  label: string;
  description: string;
  params: AutomationParam[];
}

export interface AutomationParam {
  key: string;
  label: string;
  type: 'text' | 'select' | 'email';
  options?: string[];
}

export interface SimulationLog {
  id: string;
  nodeId: string;
  nodeType: NodeType;
  nodeLabel: string;
  status: 'pending' | 'running' | 'success' | 'error' | 'skipped';
  message: string;
  timestamp: string;
  duration?: number;
}

export interface WorkflowPayload {
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowNode {
  id: string;
  type: NodeType;
  data: NodeData;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  nodeId?: string;
}

export interface Project {
  id: string;            // e.g. "proj_a1b2c3d4"
  name: string;
  description?: string;
  tags?: string[];
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;     // ISO timestamp
  updatedAt: string;
  nodeCount: number;
  edgeCount: number;
}

