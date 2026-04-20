import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import type { NodeData, NodeType, SimulationLog } from '@/types/workflow';

interface WorkflowState {
  nodes: Node<NodeData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  isPanelOpen: boolean;
  isSimulating: boolean;
  simulationLogs: SimulationLog[];
  isSandboxOpen: boolean;
  workflowName: string;
  isDirty: boolean;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  selectNode: (nodeId: string | null) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  setSimulating: (value: boolean) => void;
  setSimulationLogs: (logs: SimulationLog[]) => void;
  toggleSandbox: () => void;
  setWorkflowName: (name: string) => void;
  clearWorkflow: () => void;
  loadTemplate: (templateId: string) => void;
}

const DEFAULT_NODE_DATA: Record<NodeType, Partial<NodeData>> = {
  start: {
    label: 'Start',
    meta: '',
  },
  task: {
    label: 'New Task',
    description: '',
    assignee: '',
    dueDate: '',
    customFields: [],
  },
  approval: {
    label: 'Approval Step',
    approverRole: 'Manager',
    autoApproveThreshold: 0,
  },
  automated: {
    label: 'Automated Step',
    action: 'send_email',
    actionParams: {},
  },
  end: {
    label: 'End',
    endMessage: 'Workflow completed successfully.',
    summaryFlag: false,
  },
};

const NODE_COLORS: Record<NodeType, string> = {
  start: '#d4d4d4',
  task: '#a0a0a0',
  approval: '#c0c0c0',
  automated: '#b8b8b8',
  end: '#6a6a6a',
};

const ONBOARDING_TEMPLATE: { nodes: Node<NodeData>[]; edges: Edge[] } = {
  nodes: [
    {
      id: 'n1',
      type: 'start',
      position: { x: 250, y: 60 },
      data: { label: 'New Hire Starts', meta: 'Day 0 of onboarding', nodeType: 'start', color: NODE_COLORS.start },
    },
    {
      id: 'n2',
      type: 'task',
      position: { x: 250, y: 200 },
      data: { label: 'Collect Documents', description: 'Gather ID, contracts, and tax forms', assignee: 'HR Coordinator', dueDate: '2025-05-01', customFields: [], nodeType: 'task', color: NODE_COLORS.task },
    },
    {
      id: 'n3',
      type: 'automated',
      position: { x: 250, y: 350 },
      data: { label: 'Send Welcome Email', action: 'send_email', actionParams: { to: 'new_hire', template: 'welcome' }, nodeType: 'automated', color: NODE_COLORS.automated },
    },
    {
      id: 'n4',
      type: 'approval',
      position: { x: 250, y: 500 },
      data: { label: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 2, nodeType: 'approval', color: NODE_COLORS.approval },
    },
    {
      id: 'n5',
      type: 'end',
      position: { x: 250, y: 650 },
      data: { label: 'Onboarding Complete', endMessage: 'Employee successfully onboarded!', summaryFlag: true, nodeType: 'end', color: NODE_COLORS.end },
    },
  ],
  edges: [
    { id: 'e1', source: 'n1', target: 'n2', animated: true },
    { id: 'e2', source: 'n2', target: 'n3', animated: true },
    { id: 'e3', source: 'n3', target: 'n4', animated: true },
    { id: 'e4', source: 'n4', target: 'n5', animated: true },
  ],
};

const LEAVE_TEMPLATE: { nodes: Node<NodeData>[]; edges: Edge[] } = {
  nodes: [
    {
      id: 'l1',
      type: 'start',
      position: { x: 250, y: 60 },
      data: { label: 'Leave Request Submitted', meta: 'Employee submits leave form', nodeType: 'start', color: NODE_COLORS.start },
    },
    {
      id: 'l2',
      type: 'approval',
      position: { x: 250, y: 220 },
      data: { label: 'Manager Review', approverRole: 'Manager', autoApproveThreshold: 1, nodeType: 'approval', color: NODE_COLORS.approval },
    },
    {
      id: 'l3',
      type: 'automated',
      position: { x: 250, y: 380 },
      data: { label: 'Update Leave Balance', action: 'update_record', actionParams: { record: 'leave_balance' }, nodeType: 'automated', color: NODE_COLORS.automated },
    },
    {
      id: 'l4',
      type: 'automated',
      position: { x: 250, y: 530 },
      data: { label: 'Notify Employee', action: 'send_email', actionParams: { to: 'employee', template: 'leave_approved' }, nodeType: 'automated', color: NODE_COLORS.automated },
    },
    {
      id: 'l5',
      type: 'end',
      position: { x: 250, y: 680 },
      data: { label: 'Leave Approved', endMessage: 'Leave request processed.', summaryFlag: false, nodeType: 'end', color: NODE_COLORS.end },
    },
  ],
  edges: [
    { id: 'le1', source: 'l1', target: 'l2', animated: true },
    { id: 'le2', source: 'l2', target: 'l3', animated: true },
    { id: 'le3', source: 'l3', target: 'l4', animated: true },
    { id: 'le4', source: 'l4', target: 'l5', animated: true },
  ],
};

export const useWorkflowStore = create<WorkflowState>()(
  devtools(
    (set, get) => ({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      isPanelOpen: false,
      isSimulating: false,
      simulationLogs: [],
      isSandboxOpen: false,
      workflowName: 'Untitled Workflow',
      isDirty: false,

      onNodesChange: (changes) => {
        set({ nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[], isDirty: true });
      },

      onEdgesChange: (changes) => {
        set({ edges: applyEdgeChanges(changes, get().edges), isDirty: true });
      },

      onConnect: (connection) => {
        const edge: Edge = {
          ...connection,
          id: `e-${uuidv4().slice(0, 8)}`,
          animated: true,
          style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1.5 },
        };
        set({ edges: addEdge(edge, get().edges), isDirty: true });
      },

      addNode: (type, position) => {
        const id = `node-${uuidv4().slice(0, 8)}`;
        const newNode: Node<NodeData> = {
          id,
          type,
          position,
          data: {
            ...DEFAULT_NODE_DATA[type],
            nodeType: type,
            color: NODE_COLORS[type],
          } as NodeData,
        };
        set({ nodes: [...get().nodes, newNode], isDirty: true });
      },

      updateNodeData: (nodeId, data) => {
        set({
          nodes: get().nodes.map((n) =>
            n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
          ),
          isDirty: true,
        });
      },

      selectNode: (nodeId) => {
        set({ selectedNodeId: nodeId, isPanelOpen: nodeId !== null });
      },

      deleteNode: (nodeId) => {
        set({
          nodes: get().nodes.filter((n) => n.id !== nodeId),
          edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
          selectedNodeId: null,
          isPanelOpen: false,
          isDirty: true,
        });
      },

      deleteEdge: (edgeId) => {
        set({ edges: get().edges.filter((e) => e.id !== edgeId), isDirty: true });
      },

      setSimulating: (value) => set({ isSimulating: value }),

      setSimulationLogs: (logs) => set({ simulationLogs: logs }),

      toggleSandbox: () => set((s) => ({ isSandboxOpen: !s.isSandboxOpen })),

      setWorkflowName: (name) => set({ workflowName: name, isDirty: true }),

      clearWorkflow: () => {
        set({
          nodes: [],
          edges: [],
          selectedNodeId: null,
          isPanelOpen: false,
          simulationLogs: [],
          isDirty: false,
        });
      },

      loadTemplate: (templateId) => {
        if (templateId === 'onboarding') {
          set({ nodes: ONBOARDING_TEMPLATE.nodes, edges: ONBOARDING_TEMPLATE.edges, workflowName: 'Employee Onboarding', isDirty: false, selectedNodeId: null, isPanelOpen: false });
        } else if (templateId === 'leave') {
          set({ nodes: LEAVE_TEMPLATE.nodes, edges: LEAVE_TEMPLATE.edges, workflowName: 'Leave Approval', isDirty: false, selectedNodeId: null, isPanelOpen: false });
        }
      },
    }),
    { name: 'workflow-store' }
  )
);
