import { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ServiceNodeData } from '@/types';
import { Settings } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function ServiceNodeComponent({ data, selected }: NodeProps & { data: ServiceNodeData }) {
  const [activeTab, setActiveTab] = useState<'cpu' | 'memory' | 'disk' | 'region'>('cpu');

  const statusConfig = {
    healthy: { label: 'Success', color: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-500 dark:bg-emerald-400' },
    degraded: { label: 'Warning', color: 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30', dot: 'bg-amber-500 dark:bg-amber-400' },
    down: { label: 'Error', color: 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30', dot: 'bg-red-500 dark:bg-red-400' },
  };

  const status = statusConfig[data.status];

  const nodeTypeIcon = data.nodeType === 'database'
    ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={data.iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5V19A9 3 0 0 0 21 19V5" />
        <path d="M3 12A9 3 0 0 0 21 12" />
      </svg>
    )
    : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={data.iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    );

  // Slider gradient: green -> yellow -> red
  const sliderPercent = (data.sliderValue / 1) * 100;

  return (
    <div
      className={`
        relative min-w-[280px] rounded-xl border bg-white/95 dark:bg-[#1a1a2e]/95 backdrop-blur-sm
        shadow-xl shadow-black/5 dark:shadow-2xl dark:shadow-black/40 transition-all duration-200
        ${selected
          ? 'border-blue-500/60 ring-2 ring-blue-500/20'
          : 'border-gray-200 dark:border-white/[0.08] hover:border-gray-300 dark:hover:border-white/[0.15]'
        }
      `}
    >
      <Handle
        type="target"
        id="top"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !bg-blue-500 !border-2 !border-white dark:!border-[#1a1a2e] !-top-1.5"
      />

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-md bg-gray-100 dark:bg-white/[0.06]">
            {nodeTypeIcon}
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-white/90">{data.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] font-medium px-2 py-0.5 bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25 rounded-md transition-colors duration-200"
          >
            {data.costPerHour}
          </Badge>
          <button className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-white/[0.08] text-gray-400 dark:text-white/40 hover:text-gray-600 dark:hover:text-white/70 transition-colors">
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* Metrics row */}
      <div className="flex items-center gap-4 px-4 pt-1 pb-2">
        <span className="text-xs text-gray-500 dark:text-white/50">{data.cpuValue}</span>
        <span className="text-xs text-gray-500 dark:text-white/50">{data.memoryValue}</span>
        <span className="text-xs text-gray-500 dark:text-white/50">{data.diskValue}</span>
        <span className="text-xs text-gray-500 dark:text-white/50">{data.regionCount}</span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 pb-2.5">
        {(['cpu', 'memory', 'disk', 'region'] as const).map((tab) => (
          <button
            key={tab}
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab(tab);
            }}
            className={`
              flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all
              ${activeTab === tab
                ? 'bg-gray-200 text-gray-900 dark:bg-white/[0.12] dark:text-white/90'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/60 dark:hover:bg-white/[0.05]'
              }
            `}
          >
            {tab === 'cpu' && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <rect x="9" y="9" width="6" height="6" />
                <path d="M15 2v2M9 2v2M15 20v2M9 20v2M2 15h2M2 9h2M20 15h2M20 9h2" />
              </svg>
            )}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Slider */}
      <div className="flex items-center gap-3 px-4 pb-3">
        <div className="relative flex-1 h-1.5 rounded-full bg-gray-200 dark:bg-white/[0.08] overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${Math.min(sliderPercent, 100)}%`,
              background: 'linear-gradient(90deg, #22c55e, #eab308, #ef4444)',
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-gray-300 shadow-sm dark:border-white/80 dark:shadow-md transition-colors"
            style={{ left: `calc(${Math.min(sliderPercent, 100)}% - 6px)` }}
          />
        </div>
        <div className="flex items-center min-w-[52px] h-7 px-2 rounded-md bg-gray-50 border-gray-200 dark:bg-white/[0.06] dark:border-white/[0.08] border transition-colors">
          <span className="text-xs text-gray-600 dark:text-white/70 font-mono">{data.sliderValue}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 pb-3.5">
        <Badge
          variant="outline"
          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md border transition-colors duration-200 ${status.color}`}
        >
          <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 transition-colors duration-200 ${status.dot}`} />
          {status.label}
        </Badge>
        <div className="text-orange-500 dark:text-orange-400 font-bold text-sm tracking-tight transition-colors duration-200" style={{ fontFamily: 'system-ui' }}>
          aws
        </div>
      </div>

      <Handle
        type="source"
        id="bottom"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !bg-blue-500 !border-2 !border-white dark:!border-[#1a1a2e] !-bottom-1.5"
      />
      <Handle
        type="source"
        id="right"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-blue-500 !border-2 !border-white dark:!border-[#1a1a2e] !-right-1.5"
      />
    </div>
  );
}

export const ServiceNode = memo(ServiceNodeComponent);
