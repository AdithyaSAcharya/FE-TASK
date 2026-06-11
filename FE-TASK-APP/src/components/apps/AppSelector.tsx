import { useApps } from '@/hooks/useApps';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import { ChevronRight, AlertTriangle } from 'lucide-react';

export function AppSelector() {
  const { data: apps, isLoading, isError, refetch } = useApps();
  const selectedAppId = useAppStore((s) => s.selectedAppId);
  const setSelectedApp = useAppStore((s) => s.setSelectedApp);

  console.log(apps)

  const filteredApps = apps;

  const appIcons: Record<string, { emoji: string; bgColor: string }> = {
    'supertokens-golang': { emoji: '🟢', bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/20' },
    'supertokens-java': { emoji: '☕', bgColor: 'bg-orange-500/10 dark:bg-orange-500/20' },
    'supertokens-python': { emoji: '🐍', bgColor: 'bg-red-500/10 dark:bg-red-500/20' },
    'supertokens-ruby': { emoji: '💎', bgColor: 'bg-purple-500/10 dark:bg-purple-500/20' },
    'supertokens-go': { emoji: '🌿', bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/20' },
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 animate-in fade-in duration-500">
        <div className="relative w-8 h-8 flex items-center justify-center mb-2">
          <img
            src="/logo.png"
            alt="Logo"
            className="w-5 h-5 object-contain animate-pulse relative z-10"
          />
          <div className="absolute inset-0 border-[1.5px] border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
        <span className="text-xs text-gray-400 dark:text-white/30">Loading apps...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <AlertTriangle className="w-5 h-5 text-red-500/80 dark:text-red-400/60 mb-2" />
        <span className="text-xs text-gray-500 dark:text-white/40 mb-2">Failed to load apps</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.1] text-gray-700 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/[0.1] text-xs h-7"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white/90 mb-3 transition-colors duration-200">Application</h3>



      {/* App List */}
      <div className="flex flex-col gap-0.5">
        {filteredApps?.map((app) => {
          const icon = appIcons[app.id] ?? { emoji: '📦', bgColor: 'bg-gray-500/10 dark:bg-gray-500/20' };
          const isSelected = selectedAppId === app.id;

          return (
            <button
              key={app.id}
              onClick={() => setSelectedApp(app.id)}
              className={`
                flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all group
                ${isSelected
                  ? 'bg-gray-100 text-gray-900 dark:bg-white/[0.08] dark:text-white/90'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 dark:text-white/60 dark:hover:bg-white/[0.04] dark:hover:text-white/80'
                }
              `}
            >
              <div className={`w-7 h-7 rounded-md ${icon.bgColor} flex items-center justify-center text-sm shrink-0 transition-colors duration-200`}>
                {icon.emoji}
              </div>
              <span className="text-xs font-medium flex-1 truncate">{app.name}</span>
              <ChevronRight
                size={14}
                className={`shrink-0 transition-transform ${isSelected ? 'text-gray-500 dark:text-white/50' : 'text-gray-300 group-hover:text-gray-500 dark:text-white/20 dark:group-hover:text-white/40'}`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
