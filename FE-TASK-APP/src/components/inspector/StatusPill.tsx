import { Badge } from '@/components/ui/badge';
import type { NodeStatus } from '@/types';

interface StatusPillProps {
  status: NodeStatus;
}

const statusConfig: Record<NodeStatus, { label: string; className: string; dotColor: string }> = {
  healthy: {
    label: 'Healthy',
    className: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/25',
    dotColor: 'bg-emerald-500 dark:bg-emerald-400',
  },
  degraded: {
    label: 'Degraded',
    className: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/25',
    dotColor: 'bg-amber-500 dark:bg-amber-400',
  },
  down: {
    label: 'Down',
    className: 'bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/25',
    dotColor: 'bg-red-500 dark:bg-red-400',
  },
};

export function StatusPill({ status }: StatusPillProps) {
  const config = statusConfig[status];

  return (
    <Badge variant="outline" className={`${config.className} rounded-md text-xs font-medium px-2.5 py-0.5 transition-colors duration-200`}>
      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 transition-colors duration-200 ${config.dotColor}`} />
      {config.label}
    </Badge>
  );
}
