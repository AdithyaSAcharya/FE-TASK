import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  addEdge,
  useNodesState,
  useEdgesState,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type NodeTypes,
  useReactFlow,
  ConnectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { ServiceNode } from './ServiceNode';
import { CustomEdge } from './CustomEdge';
import { useAppStore } from '@/store/useAppStore';
import { useAppGraph } from '@/hooks/useAppGraph';
import { useHistory } from '@/hooks/useHistory';
import type { ServiceNode as ServiceNodeType, AppEdge } from '@/types';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const nodeTypes: NodeTypes = {
  service: ServiceNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

interface SavedGraph {
  nodes: ServiceNodeType[];
  edges: AppEdge[];
}

export function AppCanvas() {
  const selectedAppId = useAppStore((s) => s.selectedAppId);
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);
  const theme = useAppStore((s) => s.theme);

  const { data, isLoading, isError, refetch } = useAppGraph(selectedAppId);
  const { fitView, screenToFlowPosition } = useReactFlow();

  const [nodes, setNodes, onNodesChange] = useNodesState<ServiceNodeType>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<AppEdge>([]);

  const { takeSnapshot, undo, redo, clearHistory } = useHistory<ServiceNodeType, AppEdge>(setNodes, setEdges);

  // Refs to always have the latest nodes/edges available in effects
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  
  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [nodes, edges]);

  // Clipboard ref for Copy/Paste
  const clipboardRef = useRef<ServiceNodeType | null>(null);

  // Per-app saved graphs — preserves user edits when switching apps
  const savedGraphsRef = useRef<Map<string, SavedGraph>>(new Map());
  const loadedAppIdRef = useRef<string | null>(null);

  useEffect(() => {
    // If the app changed, save the old app's state before switching
    if (loadedAppIdRef.current && loadedAppIdRef.current !== selectedAppId) {
      if (nodesRef.current.length > 0) {
        savedGraphsRef.current.set(loadedAppIdRef.current, {
          nodes: nodesRef.current,
          edges: edgesRef.current,
        });
      }
      // Clear nodes while new app loads
      setNodes([]);
      setEdges([]);
      loadedAppIdRef.current = null;
    }

    if (!selectedAppId) return;

    // Load the new app's state if we haven't yet
    if (loadedAppIdRef.current !== selectedAppId) {
      const saved = savedGraphsRef.current.get(selectedAppId);
      if (saved) {
        setNodes(saved.nodes);
        setEdges(saved.edges.map(e => ({ ...e, animated: true })));
        loadedAppIdRef.current = selectedAppId;
        setTimeout(() => fitView({ padding: 0.2 }), 100);
      } else if (data) {
        setNodes(data.nodes);
        setEdges(data.edges.map(e => ({ ...e, animated: true })));
        loadedAppIdRef.current = selectedAppId;
        setTimeout(() => fitView({ padding: 0.2 }), 100);
      }
      clearHistory();
    }
  }, [selectedAppId, data, setNodes, setEdges, fitView, clearHistory]);

  const handleNodesChange: OnNodesChange<ServiceNodeType> = useCallback(
    (changes) => {
      // Clear selection when node is deleted
      const removals = changes.filter((c) => c.type === 'remove');
      if (removals.length > 0) {
        takeSnapshot(nodesRef.current, edgesRef.current);
        setSelectedNode(null);
      }
      onNodesChange(changes);
    },
    [onNodesChange, setSelectedNode, takeSnapshot]
  );

  const handleEdgesChange: OnEdgesChange<AppEdge> = useCallback(
    (changes) => {
      const removals = changes.filter((c) => c.type === 'remove');
      if (removals.length > 0) {
        takeSnapshot(nodesRef.current, edgesRef.current);
      }
      onEdgesChange(changes);
    },
    [onEdgesChange, takeSnapshot]
  );

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: ServiceNodeType) => {
      setSelectedNode(node.id);
      if (window.innerWidth < 768) {
        useAppStore.getState().setMobilePanelOpen(true);
      } else {
        if (!useAppStore.getState().isRightPanelOpen) {
          useAppStore.getState().toggleRightPanel();
        }
      }
    },
    [setSelectedNode]
  );

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const handleConnect: OnConnect = useCallback(
    (connection) => {
      takeSnapshot(nodesRef.current, edgesRef.current);
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
    },
    [setEdges, takeSnapshot]
  );

  const handleNodeDragStart = useCallback(() => {
    takeSnapshot(nodesRef.current, edgesRef.current);
  }, [takeSnapshot]);

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const handleAddNode = useCallback((dbType: 'Mongo' | 'Redis' | 'SQL' | 'Custom Service') => {
    takeSnapshot(nodesRef.current, edgesRef.current);
    const newNodeId = `node-${Date.now()}`;
    const flowPosition = screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    let iconColor = '#3b82f6';
    let nodeType: 'database' | 'service' = 'service';
    
    if (dbType === 'Mongo') { iconColor = '#10b981'; nodeType = 'database'; }
    if (dbType === 'Redis') { iconColor = '#ef4444'; nodeType = 'database'; }
    if (dbType === 'SQL') { iconColor = '#3b82f6'; nodeType = 'database'; }

    const newNode: ServiceNodeType = {
      id: newNodeId,
      type: 'service',
      position: flowPosition,
      zIndex: 1000,
      selected: true,
      data: {
        label: dbType === 'Custom Service' ? 'New Service' : dbType,
        description: dbType === 'Custom Service' ? 'A custom service component' : `Newly added ${dbType} database`,
        status: 'healthy',
        sliderValue: 0,
        cpuValue: 0,
        memoryValue: '256MB',
        diskValue: '10GB',
        regionCount: 1,
        costPerHour: '$0.00',
        provider: 'aws',
        nodeType,
        iconColor,
      },
    };

    setNodes((nds) => [
      ...nds.map(n => ({ ...n, selected: false })), 
      newNode
    ]);
    setIsAddMenuOpen(false);
    
    // Auto-select and open panel
    setSelectedNode(newNodeId);
    if (window.innerWidth < 768) {
      useAppStore.getState().setMobilePanelOpen(true);
    } else {
      if (!useAppStore.getState().isRightPanelOpen) {
        useAppStore.getState().toggleRightPanel();
      }
    }
  }, [screenToFlowPosition, setNodes, setSelectedNode, takeSnapshot]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      const selectedNodeId = useAppStore.getState().selectedNodeId;

      // Undo / Redo
      if (e.shiftKey && e.key.toLowerCase() === 'z') {
        if (e.metaKey || e.ctrlKey) {
          // Cmd+Shift+Z => Redo
          e.preventDefault();
          redo(nodesRef.current, edgesRef.current);
        } else {
          // Shift+Z => Undo (as requested)
          e.preventDefault();
          undo(nodesRef.current, edgesRef.current);
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        // Cmd+Z => Undo
        e.preventDefault();
        undo(nodesRef.current, edgesRef.current);
      }

      if (e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'n':
            e.preventDefault();
            handleAddNode('Custom Service');
            break;
        }
      }

      // Handle Copy/Paste (both Shift+C/P and Cmd/Ctrl+C/V)
      const isCopy = (e.shiftKey && e.key.toLowerCase() === 'c') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c');
      const isPaste = (e.shiftKey && e.key.toLowerCase() === 'p') || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'v');

      if (isCopy) {
        const activeId = selectedNodeId;
        const nodeToCopy = nodesRef.current.find(n => n.id === activeId || n.selected);
        if (nodeToCopy) {
          e.preventDefault();
          clipboardRef.current = nodeToCopy;
        }
      } else if (isPaste) {
        if (clipboardRef.current) {
          e.preventDefault();
          takeSnapshot(nodesRef.current, edgesRef.current);
          
          const newNodeId = `node-${Date.now()}`;
          const newNode = {
            ...JSON.parse(JSON.stringify(clipboardRef.current)),
            id: newNodeId,
            position: {
              x: clipboardRef.current.position.x + 30,
              y: clipboardRef.current.position.y + 30,
            },
            selected: true,
            zIndex: 1000,
          };
          
          setNodes(nds => [...nds.map(n => ({...n, selected: false})), newNode]);
          useAppStore.getState().setSelectedNode(newNodeId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [handleAddNode, undo, redo, takeSnapshot, setNodes]);

  const defaultEdgeOptions = useMemo(() => ({
    style: { stroke: theme === 'dark' ? '#ffffff20' : '#00000020', strokeWidth: 1.5 },
    type: 'custom',
    animated: true,
  }), [theme]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-[#0f0f1a] transition-colors duration-200">
        <div className="flex flex-col items-center gap-4 animate-in fade-in duration-500">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="w-12 h-12 object-contain animate-pulse relative z-10" 
            />
            <div className="absolute inset-0 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
          <span className="text-sm font-medium text-gray-500 dark:text-white/40">Loading graph...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-[#0f0f1a] transition-colors duration-200">
        <div className="flex flex-col items-center gap-3">
          <AlertTriangle className="w-8 h-8 text-red-500/80 dark:text-red-400/60" />
          <span className="text-sm text-gray-500 dark:text-white/40">Failed to load graph</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="mt-2 bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/[0.1]"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onNodeDragStart={handleNodeDragStart}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        deleteKeyCode={['Backspace', 'Delete']}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        className="bg-gray-50 dark:bg-[#0f0f1a] transition-colors duration-200"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.5}
          color={theme === 'dark' ? '#ffffff20' : '#00000030'}
        />
        <Controls
          showInteractive={false}
          className="!bg-white dark:!bg-[#1a1a2e] !border-gray-200 dark:!border-white/[0.08] !shadow-lg [&_button]:!bg-white dark:[&_button]:!bg-[#1a1a2e] [&_button]:!border-gray-200 dark:[&_button]:!border-white/[0.08] [&_button]:!text-gray-500 dark:[&_button]:!text-white/50 [&_button:hover]:!bg-gray-50 dark:[&_button:hover]:!bg-white/[0.08] [&_button:hover]:!text-gray-900 dark:[&_button:hover]:!text-white/80 [&_svg]:!fill-current"
        />
        <Panel position="bottom-center" className="mb-4 relative">
          {isAddMenuOpen && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-white dark:bg-[#1a1a2e] border border-gray-200 dark:border-white/[0.08] rounded-xl shadow-xl overflow-hidden py-1 z-50 animate-in slide-in-from-bottom-2 fade-in">
              <button 
                onClick={() => handleAddNode('Custom Service')}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-white/[0.04] text-gray-700 dark:text-white/80 transition-colors flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Custom Service
              </button>
              <div className="h-px bg-gray-100 dark:bg-white/[0.04] mx-2 my-1" />
              <button 
                onClick={() => handleAddNode('Mongo')}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 text-gray-700 dark:text-white/80 transition-colors flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                Mongo Database
              </button>
              <button 
                onClick={() => handleAddNode('Redis')}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 text-gray-700 dark:text-white/80 transition-colors flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-red-500" />
                Redis Database
              </button>
              <button 
                onClick={() => handleAddNode('SQL')}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400 text-gray-700 dark:text-white/80 transition-colors flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                SQL Database
              </button>
            </div>
          )}
          
          <Button 
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            className="rounded-full shadow-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 px-5 h-10"
          >
            <Plus size={16} className={`transition-transform duration-200 ${isAddMenuOpen ? 'rotate-45' : ''}`} />
            Add Node
          </Button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
