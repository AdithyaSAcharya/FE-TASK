import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import type { ServiceNodeData, NodeStatus } from '@/types';

interface ConfigTabProps {
  data: ServiceNodeData;
  onUpdate: (updates: Partial<ServiceNodeData>) => void;
}

export function ConfigTab({ data, onUpdate }: ConfigTabProps) {
  // Local state for immediate UI updates — syncs back to ReactFlow via onUpdate
  const [name, setName] = useState(data.label);
  const [description, setDescription] = useState(data.description);
  const [sliderValue, setSliderValue] = useState(data.sliderValue);

  // Sync local state when the selected node changes (different node clicked)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(data.label);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDescription(data.description);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSliderValue(data.sliderValue);
  }, [data.label, data.description, data.sliderValue]);

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVal = e.target.value;
      setName(newVal);
      onUpdate({ label: newVal });
    },
    [onUpdate]
  );

  const handleDescriptionChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newVal = e.target.value;
      setDescription(newVal);
      onUpdate({ description: newVal });
    },
    [onUpdate]
  );

  const handleSliderChange = useCallback(
    (value: number | readonly number[]) => {
      const val = typeof value === 'number' ? value : value[0];
      const newVal = Number((val / 100).toFixed(2));
      setSliderValue(newVal);
      onUpdate({ sliderValue: newVal, cpuValue: newVal });
    },
    [onUpdate]
  );

  const handleNumericChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0 && val <= 1) {
        const newVal = Number(val.toFixed(2));
        setSliderValue(newVal);
        onUpdate({ sliderValue: newVal, cpuValue: newVal });
      }
    },
    [onUpdate]
  );

  const sliderDisplayValue = Math.round(sliderValue * 100);

  return (
    <div className="space-y-4 py-3">
      {/* Name */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Name</label>
        <Input
          value={name}
          onChange={handleNameChange}
          className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 focus-visible:ring-blue-500/30 transition-colors"
        />
      </div>

      {/* Status */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Status</label>
        <select
          value={data.status}
          onChange={(e) => onUpdate({ status: e.target.value as NodeStatus })}
          className="w-full bg-white dark:bg-[#1a1a2e] border border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 px-3 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-colors appearance-none"
        >
          <option value="healthy">Healthy</option>
          <option value="degraded">Degraded</option>
          <option value="down">Down</option>
        </select>
      </div>

      {/* Icon Color */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Icon Color</label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={data.iconColor || '#3b82f6'}
            onChange={(e) => onUpdate({ iconColor: e.target.value })}
            className="w-9 h-9 p-0.5 rounded cursor-pointer bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] transition-colors"
          />
          <Input
            type="text"
            value={data.iconColor || '#3b82f6'}
            onChange={(e) => onUpdate({ iconColor: e.target.value })}
            className="flex-1 bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 font-mono uppercase focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Description</label>
        <Textarea
          value={description}
          onChange={handleDescriptionChange}
          rows={3}
          className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm resize-none focus-visible:ring-blue-500/30 transition-colors"
        />
      </div>

      {/* Synced Slider + Input */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">CPU Usage</label>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Slider
              value={[sliderDisplayValue]}
              onValueChange={handleSliderChange}
              max={100}
              min={0}
              step={1}
            />
          </div>
          <Input
            type="number"
            value={String(sliderValue)}
            onChange={handleNumericChange}
            min={0}
            max={1}
            step={0.01}
            className="w-20 bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 text-center font-mono focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Memory */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Memory</label>
          <Input
            value={data.memoryValue}
            onChange={(e) => onUpdate({ memoryValue: e.target.value })}
            className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>
        
        {/* Disk */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Disk</label>
          <Input
            value={data.diskValue}
            onChange={(e) => onUpdate({ diskValue: e.target.value })}
            className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>
        
        {/* Regions */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Regions</label>
          <Input
            type="number"
            min={1}
            value={data.regionCount}
            onChange={(e) => onUpdate({ regionCount: parseInt(e.target.value) || 1 })}
            className="bg-white dark:bg-white/[0.05] border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white/90 text-sm h-9 focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>

        {/* Cost */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-white/50 uppercase tracking-wider">Cost</label>
          <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium transition-colors h-9 flex items-center">{data.costPerHour}</div>
        </div>
      </div>
    </div>
  );
}
