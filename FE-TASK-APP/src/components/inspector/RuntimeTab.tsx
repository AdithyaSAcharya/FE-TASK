import type { ServiceNodeData } from '@/types';
import { StatusPill } from './StatusPill';
import { Clock, MapPin, HardDrive, Cpu } from 'lucide-react';

interface RuntimeTabProps {
  data: ServiceNodeData;
}

export function RuntimeTab({ data }: RuntimeTabProps) {
  return (
    <div className="space-y-4 py-3">
      {/* Status */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Status</label>
        <div>
          <StatusPill status={data.status} />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.06] transition-colors">
          <Cpu size={14} className="text-blue-500/70 dark:text-blue-400/60" />
          <div>
            <div className="text-[10px] text-gray-400 dark:text-white/40 uppercase">CPU</div>
            <div className="text-sm text-gray-800 dark:text-white/80 font-mono">{data.cpuValue}</div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.06] transition-colors">
          <HardDrive size={14} className="text-purple-500/70 dark:text-purple-400/60" />
          <div>
            <div className="text-[10px] text-gray-400 dark:text-white/40 uppercase">Memory</div>
            <div className="text-sm text-gray-800 dark:text-white/80 font-mono">{data.memoryValue}</div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.06] transition-colors">
          <HardDrive size={14} className="text-amber-500/70 dark:text-amber-400/60" />
          <div>
            <div className="text-[10px] text-gray-400 dark:text-white/40 uppercase">Disk</div>
            <div className="text-sm text-gray-800 dark:text-white/80 font-mono">{data.diskValue}</div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.06] transition-colors">
          <MapPin size={14} className="text-emerald-500/70 dark:text-emerald-400/60" />
          <div>
            <div className="text-[10px] text-gray-400 dark:text-white/40 uppercase">Regions</div>
            <div className="text-sm text-gray-800 dark:text-white/80 font-mono">{data.regionCount}</div>
          </div>
        </div>
      </div>

      {/* Provider */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Provider</label>
        <div className="text-orange-500 dark:text-orange-400 font-bold text-base tracking-tight transition-colors">
          {data.provider.toUpperCase()}
        </div>
      </div>

      {/* Uptime */}
      <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-white/40 transition-colors">
        <Clock size={12} />
        <span>Last checked 2 minutes ago</span>
      </div>
    </div>
  );
}
