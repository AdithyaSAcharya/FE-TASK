import { useQuery } from '@tanstack/react-query';
import type { AppInfo } from '@/types';

async function fetchApps(): Promise<AppInfo[]> {
  const response = await fetch('/api/apps');
  if (!response.ok) {
    throw new Error('Failed to fetch apps');
  }
  const json = await response.json() as { data: AppInfo[] };
  return json.data;
}

export function useApps() {
  return useQuery({
    queryKey: ['apps'],
    queryFn: fetchApps,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
