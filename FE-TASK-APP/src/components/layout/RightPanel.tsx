import { useAppStore } from '@/store/useAppStore';
import { AppSelector } from '@/components/apps/AppSelector';
import { NodeInspector } from '@/components/inspector/NodeInspector';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RightPanel() {
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const isRightPanelOpen = useAppStore((s) => s.isRightPanelOpen);
  const toggleRightPanel = useAppStore((s) => s.toggleRightPanel);

  if (!isRightPanelOpen) {
    return null;
  }

  return (
    <aside className="hidden md:flex flex-col w-80 h-full overflow-hidden bg-white dark:bg-[#111122] border-l border-gray-200 dark:border-white/[0.06] shrink-0 transition-colors duration-200 relative">
      <div className="absolute top-2 right-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleRightPanel}
          className="h-6 w-6 p-0 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/80 dark:hover:bg-white/[0.08]"
        >
          <X size={14} />
        </Button>
      </div>
      
      <div className="flex flex-col h-full overflow-y-auto custom-scrollbar px-5 py-6 gap-6">
        <AppSelector />
        
        {selectedNodeId ? (
          <div className="border-t border-gray-200 dark:border-white/[0.06] pt-6">
            <NodeInspector />
          </div>
        ) : (
          <div className="border-t border-gray-200 dark:border-white/[0.06] pt-6 flex flex-col items-center justify-center text-center py-6">
            <p className="text-sm text-gray-400 dark:text-white/30">Select a node to inspect</p>
          </div>
        )}
      </div>
    </aside>
  );
}
