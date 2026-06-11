import type { Node, Edge } from '@xyflow/react';

export type NodeStatus = 'healthy' | 'degraded' | 'down';

export interface AppInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  iconColor: string;
}

export interface ServiceNodeData {
  label: string;
  description: string;
  status: NodeStatus;
  sliderValue: number;
  cpuValue: number;
  memoryValue: string;
  diskValue: string;
  regionCount: number;
  costPerHour: string;
  provider: string;
  nodeType: 'service' | 'database';
  iconColor: string;
  [key: string]: unknown;
}

export type ServiceNode = Node<ServiceNodeData, 'service'>;
export type AppEdge = Edge;

export interface GraphResponse {
  nodes: ServiceNode[];
  edges: AppEdge[];
}
