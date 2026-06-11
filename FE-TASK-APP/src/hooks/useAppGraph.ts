import { useQuery } from '@tanstack/react-query';
import type { GraphResponse } from '@/types';

async function fetchAppGraph(appId: string): Promise<GraphResponse> {
  const response = await fetch(`/api/apps/${appId}/graph`);
  if (!response.ok) {
    throw new Error('Failed to fetch graph data');
  }
  const json = await response.json() as { data: GraphResponse };
  return json.data;
}

export function useAppGraph(appId: string | null) {
  return useQuery({
    queryKey: ['app-graph', appId],
    queryFn: () => fetchAppGraph(appId!),
    enabled: !!appId,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}
