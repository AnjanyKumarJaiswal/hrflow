'use client';
import dynamic from 'next/dynamic';
import { TopBar } from '@/components/layout/TopBar';
import { NodeSidebar } from '@/components/sidebar/NodeSidebar';
import { NodeFormPanel } from '@/components/panels/NodeFormPanel';
import { SandboxPanel } from '@/components/panels/SandboxPanel';
import { ProjectsPanel } from '@/components/projects/ProjectsPanel';
import { useWorkflowStore } from '@/lib/store/workflowStore';

const WorkflowCanvas = dynamic(
  () => import('@/components/canvas/WorkflowCanvas').then((m) => m.WorkflowCanvas),
  { ssr: false }
);

export default function Home() {
  const { isPanelOpen } = useWorkflowStore();

  return (
    <main style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <TopBar />
      <div style={{ flex: 1, display: 'flex', position: 'relative', overflow: 'hidden' }}>
        <NodeSidebar />
        <div
          style={{
            flex: 1,
            marginLeft: 0,
            marginRight: isPanelOpen ? 320 : 0,
            height: '100%',
            transition: 'margin-right 0.25s ease',
            position: 'relative',
          }}
        >
          <WorkflowCanvas />
        </div>
        <NodeFormPanel />
        <SandboxPanel />
        <ProjectsPanel />
      </div>
    </main>
  );
}

