import { useCallback } from 'react';
import { useReactFlow, useStore } from '@xyflow/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppStore } from '@/store/useAppStore';
import { StatusPill } from './StatusPill';
import { ConfigTab } from './ConfigTab';
import { RuntimeTab } from './RuntimeTab';
import type { ServiceNodeData, ServiceNode } from '@/types';
import { X } from 'lucide-react';

export function NodeInspector() {
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const activeInspectorTab = useAppStore((s) => s.activeInspectorTab);
  const setActiveInspectorTab = useAppStore((s) => s.setActiveInspectorTab);
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);

  const { setNodes } = useReactFlow<ServiceNode>();

  // useStore subscribes reactively — re-renders when nodes change
  const selectedNode = useStore(
    useCallback(
      (state) => state.nodes.find((n) => n.id === selectedNodeId) as ServiceNode | undefined,
      [selectedNodeId]
    )
  );

  const handleUpdate = useCallback(
    (updates: Partial<ServiceNodeData>) => {
      if (!selectedNodeId) return;
      setNodes((nds) =>
        nds.map((n) =>
          n.id === selectedNodeId
            ? { ...n, data: { ...n.data, ...updates } }
            : n
        )
      );
    },
    [selectedNodeId, setNodes]
  );

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-white/[0.04] flex items-center justify-center mb-3 transition-colors duration-200">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300 dark:text-white/20">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 12h6M12 9v6" />
          </svg>
        </div>
        <p className="text-sm text-gray-400 dark:text-white/30">Select a node to inspect</p>
        <p className="text-xs text-gray-300 dark:text-white/20 mt-1">Click on any service node on the canvas</p>
      </div>
    );
  }

  const nodeData = selectedNode.data;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200 dark:border-white/[0.06] transition-colors duration-200">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: nodeData.iconColor }}
          />
          <span className="text-sm font-semibold text-gray-900 dark:text-white/90">{nodeData.label}</span>
          <StatusPill status={nodeData.status} />
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-white/[0.08] text-gray-400 dark:text-white/30 hover:text-gray-600 dark:hover:text-white/60 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Tabs */}
      <Tabs
        defaultValue={activeInspectorTab}
        onValueChange={(v) => setActiveInspectorTab(v as 'config' | 'runtime')}
      >
        <TabsList className="w-full bg-gray-100 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.06] rounded-lg h-9 transition-colors duration-200 p-0.5">
          <TabsTrigger
            value="config"
            className="flex-1 text-xs data-active:bg-white dark:data-active:bg-white/[0.1] data-active:text-gray-900 dark:data-active:text-white/90 data-active:shadow-sm text-gray-500 dark:text-white/40 rounded-md transition-all"
          >
            Config
          </TabsTrigger>
          <TabsTrigger
            value="runtime"
            className="flex-1 text-xs data-active:bg-white dark:data-active:bg-white/[0.1] data-active:text-gray-900 dark:data-active:text-white/90 data-active:shadow-sm text-gray-500 dark:text-white/40 rounded-md transition-all"
          >
            Runtime
          </TabsTrigger>
        </TabsList>
        <TabsContent value="config">
          <ConfigTab data={nodeData} onUpdate={handleUpdate} />
        </TabsContent>
        <TabsContent value="runtime">
          <RuntimeTab data={nodeData} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
