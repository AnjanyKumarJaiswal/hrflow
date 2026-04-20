import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Project, NodeData } from '@/types/workflow';
import type { Node, Edge } from '@xyflow/react';

const generateProjectId = () => `proj_${uuidv4().replace(/-/g, '').slice(0, 10)}`;

/* Seed projects so the app starts with real content */
const SEED_PROJECTS: Project[] = [
  {
    id: 'proj_untitled01',
    name: 'Untitled Workflow',
    description: 'A blank workflow ready for your ideas.',
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nodeCount: 0,
    edgeCount: 0,
    nodes: [],
    edges: [],
  },
  {
    id: 'proj_onboarding01',
    name: 'Employee Onboarding',
    description: 'Standard new hire onboarding flow from Day 0 to completion.',
    tags: ['hr', 'onboarding'],
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    nodeCount: 5,
    edgeCount: 4,
    nodes: [
      { id: 'n1', type: 'start', position: { x: 250, y: 60 }, data: { label: 'New Hire Starts', meta: 'Day 0 of onboarding', nodeType: 'start', color: '#d4d4d4' } },
      { id: 'n2', type: 'task', position: { x: 250, y: 200 }, data: { label: 'Collect Documents', description: 'Gather ID, contracts, and tax forms', assignee: 'HR Coordinator', dueDate: '2025-05-01', customFields: [], nodeType: 'task', color: '#a0a0a0' } },
      { id: 'n3', type: 'automated', position: { x: 250, y: 350 }, data: { label: 'Send Welcome Email', action: 'send_email', actionParams: { to: 'new_hire', template: 'welcome' }, nodeType: 'automated', color: '#b8b8b8' } },
      { id: 'n4', type: 'approval', position: { x: 250, y: 500 }, data: { label: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 2, nodeType: 'approval', color: '#c0c0c0' } },
      { id: 'n5', type: 'end', position: { x: 250, y: 650 }, data: { label: 'Onboarding Complete', endMessage: 'Employee successfully onboarded!', summaryFlag: true, nodeType: 'end', color: '#6a6a6a' } },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' }, { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n4' }, { id: 'e4', source: 'n4', target: 'n5' },
    ],
  },
  {
    id: 'proj_leaveapproval01',
    name: 'Leave Approval',
    description: 'Employee leave request routing and approval process.',
    tags: ['hr', 'leave'],
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    nodeCount: 5,
    edgeCount: 4,
    nodes: [
      { id: 'l1', type: 'start', position: { x: 250, y: 60 }, data: { label: 'Leave Request Submitted', meta: 'Employee submits leave form', nodeType: 'start', color: '#d4d4d4' } },
      { id: 'l2', type: 'approval', position: { x: 250, y: 220 }, data: { label: 'Manager Review', approverRole: 'Manager', autoApproveThreshold: 1, nodeType: 'approval', color: '#c0c0c0' } },
      { id: 'l3', type: 'automated', position: { x: 250, y: 380 }, data: { label: 'Update Leave Balance', action: 'update_record', actionParams: { record: 'leave_balance' }, nodeType: 'automated', color: '#b8b8b8' } },
      { id: 'l4', type: 'automated', position: { x: 250, y: 530 }, data: { label: 'Notify Employee', action: 'send_email', actionParams: { to: 'employee', template: 'leave_approved' }, nodeType: 'automated', color: '#b8b8b8' } },
      { id: 'l5', type: 'end', position: { x: 250, y: 680 }, data: { label: 'Leave Approved', endMessage: 'Leave request processed.', summaryFlag: false, nodeType: 'end', color: '#6a6a6a' } },
    ],
    edges: [
      { id: 'le1', source: 'l1', target: 'l2' }, { id: 'le2', source: 'l2', target: 'l3' },
      { id: 'le3', source: 'l3', target: 'l4' }, { id: 'le4', source: 'l4', target: 'l5' },
    ],
  },
  {
    id: 'proj_offboarding01',
    name: 'Employee Offboarding',
    description: 'Structured exit process for departing employees.',
    tags: ['hr', 'offboarding'],
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    nodeCount: 4,
    edgeCount: 3,
    nodes: [
      { id: 'o1', type: 'start', position: { x: 250, y: 60 }, data: { label: 'Resignation Received', meta: 'Last working day confirmed', nodeType: 'start', color: '#d4d4d4' } },
      { id: 'o2', type: 'task', position: { x: 250, y: 220 }, data: { label: 'Exit Interview', description: 'Schedule and conduct exit interview', assignee: 'HRBP', dueDate: '', customFields: [], nodeType: 'task', color: '#a0a0a0' } },
      { id: 'o3', type: 'automated', position: { x: 250, y: 380 }, data: { label: 'Revoke System Access', action: 'update_record', actionParams: { record: 'employee_status', value: 'inactive' }, nodeType: 'automated', color: '#b8b8b8' } },
      { id: 'o4', type: 'end', position: { x: 250, y: 530 }, data: { label: 'Offboarding Complete', endMessage: 'Employee successfully offboarded.', summaryFlag: true, nodeType: 'end', color: '#6a6a6a' } },
    ],
    edges: [
      { id: 'oe1', source: 'o1', target: 'o2' }, { id: 'oe2', source: 'o2', target: 'o3' },
      { id: 'oe3', source: 'o3', target: 'o4' },
    ],
  },
];

interface ProjectsState {
  projects: Project[];
  activeProjectId: string;
  isPanelOpen: boolean;

  openPanel: () => void;
  closePanel: () => void;

  createProject: (name: string, description?: string) => Project;
  saveProject: (
    id: string,
    name: string,
    nodes: Node<NodeData>[],
    edges: Edge[]
  ) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => Project;
  updateProjectMeta: (id: string, patch: Partial<Pick<Project, 'name' | 'description' | 'tags'>>) => void;
  setActiveProject: (id: string) => string;  // returns id
  getProject: (id: string) => Project | undefined;
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: SEED_PROJECTS,
      activeProjectId: SEED_PROJECTS[0].id,
      isPanelOpen: false,

      openPanel: () => set({ isPanelOpen: true }),
      closePanel: () => set({ isPanelOpen: false }),

      getProject: (id) => get().projects.find((p) => p.id === id),

      createProject: (name, description) => {
        const newProject: Project = {
          id: generateProjectId(),
          name,
          description: description || '',
          tags: [],
          nodes: [],
          edges: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          nodeCount: 0,
          edgeCount: 0,
        };
        set((s) => ({ projects: [newProject, ...s.projects], activeProjectId: newProject.id }));
        return newProject;
      },

      saveProject: (id, name, nodes, edges) => {
        const now = new Date().toISOString();
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id
              ? {
                  ...p,
                  name,
                  updatedAt: now,
                  nodeCount: nodes.length,
                  edgeCount: edges.length,
                  nodes: nodes.map((n) => ({
                    id: n.id,
                    type: n.data.nodeType,
                    data: n.data,
                    position: n.position,
                  })),
                  edges: edges.map((e) => ({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                  })),
                }
              : p
          ),
        }));
      },

      deleteProject: (id) => {
        set((s) => {
          const remaining = s.projects.filter((p) => p.id !== id);
          const newActiveId = s.activeProjectId === id
            ? (remaining[0]?.id ?? '')
            : s.activeProjectId;
          return { projects: remaining, activeProjectId: newActiveId };
        });
      },

      duplicateProject: (id) => {
        const source = get().projects.find((p) => p.id === id);
        if (!source) throw new Error('Project not found');
        const now = new Date().toISOString();
        const dupe: Project = {
          ...source,
          id: generateProjectId(),
          name: `${source.name} (copy)`,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ projects: [dupe, ...s.projects] }));
        return dupe;
      },

      updateProjectMeta: (id, patch) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
          ),
        }));
      },

      setActiveProject: (id) => {
        set({ activeProjectId: id });
        return id;
      },
    }),
    {
      name: 'hrflow-projects',
      version: 1,
    }
  )
);
