import { useReactFlow, useNodes } from '@xyflow/react';
import { useAppStore } from '@/store/useAppStore';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { ServiceNode as ServiceNodeType } from '@/types';

const GithubIcon = ({ className, size }: { className?: string; size: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

export function LeftRail() {
  const nodes = useNodes<ServiceNodeType>();
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const { fitView } = useReactFlow();

  const handleNodeClick = (node: ServiceNodeType) => {
    setSelectedNode(node.id);
    if (window.innerWidth < 768) {
      useAppStore.getState().setMobilePanelOpen(true);
    } else {
      if (!useAppStore.getState().isRightPanelOpen) {
        useAppStore.getState().toggleRightPanel();
      }
    }
    fitView({ nodes: [node], duration: 800, maxZoom: 1.5 });
  };

  const getIconForNode = (node: ServiceNodeType) => {
    const data = node.data;
    if (!data || !data.nodeType) {
      const firstLetter = String(data?.label || '?').charAt(0).toUpperCase();
      return <span className="text-sm font-bold text-gray-300 dark:text-gray-400">{firstLetter}</span>;
    }

    if (data.nodeType === 'database') {
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={data.iconColor || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5V19A9 3 0 0 0 21 19V5" />
          <path d="M3 12A9 3 0 0 0 21 12" />
        </svg>
      );
    }

    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={data.iconColor || 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    );
  };

  if (nodes.length === 0) {
    return null;
  }

  return (
    <nav className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-40">
      <div className="flex flex-col w-11 bg-white dark:bg-[#0d1117] rounded-2xl shadow-xl border border-gray-200 dark:border-white/[0.08] overflow-hidden">
        
        {/* Top GitHub section */}
        <div className="w-full h-12 bg-blue-50 dark:bg-[#161b22] flex items-center justify-center border-b border-gray-200 dark:border-white/[0.05] cursor-pointer hover:bg-blue-100 dark:hover:bg-[#1f242c] transition-colors">
          <GithubIcon size={20} className="text-gray-700 dark:text-white" />
        </div>

        {/* Nodes list */}
        <div className="flex flex-col items-center py-3 gap-3">
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const label = String(node.data?.label || 'Unnamed');

            return (
              <Tooltip key={node.id}>
                <TooltipTrigger render={
                  <button
                    onClick={() => handleNodeClick(node)}
                    className={`
                      relative flex items-center justify-center w-8 h-8 rounded-lg transition-all
                      ${isSelected
                        ? 'bg-gray-100 dark:bg-white/[0.12] scale-110'
                        : 'hover:bg-gray-50 dark:hover:bg-white/[0.06] hover:scale-105'
                      }
                    `}
                  >
                    {getIconForNode(node)}
                    {isSelected && (
                      <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-4 bg-blue-500 rounded-r-md" />
                    )}
                  </button>
                } />
                <TooltipContent side="right" className="bg-gray-900 text-gray-50 border-gray-800 dark:bg-[#1a1a2e] dark:text-white/80 dark:border-white/[0.1] text-xs">
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
