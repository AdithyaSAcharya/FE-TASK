import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactFlowProvider } from '@xyflow/react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TopBar } from '@/components/layout/TopBar';
import { LeftRail } from '@/components/layout/LeftRail';
import { RightPanel } from '@/components/layout/RightPanel';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { AppCanvas } from '@/components/canvas/AppCanvas';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

function AppLayout() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#0f0f1a] text-gray-900 dark:text-white overflow-hidden transition-colors duration-200">
      <TopBar />
      <div className="flex flex-1 overflow-hidden relative">
        <LeftRail />
        <AppCanvas />
        <RightPanel />
      </div>
      <MobileDrawer />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactFlowProvider>
        <TooltipProvider delayDuration={200}>
          <AppLayout />
        </TooltipProvider>
      </ReactFlowProvider>
    </QueryClientProvider>
  );
}
