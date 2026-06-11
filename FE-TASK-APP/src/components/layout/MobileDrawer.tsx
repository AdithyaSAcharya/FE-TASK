import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useAppStore } from '@/store/useAppStore';
import { AppSelector } from '@/components/apps/AppSelector';
import { NodeInspector } from '@/components/inspector/NodeInspector';
import { useEffect } from 'react';

export function MobileDrawer() {
  const isOpen = useAppStore((s) => s.isMobilePanelOpen);
  const setMobilePanelOpen = useAppStore((s) => s.setMobilePanelOpen);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isOpen) {
        setMobilePanelOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen, setMobilePanelOpen]);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => setMobilePanelOpen(open)}>
      <SheetContent
        side="right"
        className="w-[320px] bg-white dark:bg-[#111122] border-l border-gray-200 dark:border-white/[0.06] p-0 overflow-y-auto transition-colors duration-200"
      >
        <SheetHeader className="px-4 pt-4 pb-2">
          <SheetTitle className="text-sm font-semibold text-gray-900 dark:text-white/90">Panel</SheetTitle>
        </SheetHeader>

        <div className="px-4 pb-4 border-b border-gray-200 dark:border-white/[0.06]">
          <AppSelector />
        </div>

        <div className="px-4 py-4">
          {selectedNodeId ? (
            <NodeInspector />
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12">
              <p className="text-sm text-gray-400 dark:text-white/30">Select a node to inspect</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
