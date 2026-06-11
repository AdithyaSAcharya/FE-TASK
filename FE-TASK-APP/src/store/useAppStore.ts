import { create } from 'zustand';

interface AppState {
  selectedAppId: string | null;
  selectedNodeId: string | null;
  isMobilePanelOpen: boolean;
  isRightPanelOpen: boolean;
  activeInspectorTab: 'config' | 'runtime';
  theme: 'light' | 'dark';

  setSelectedApp: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  toggleMobilePanel: () => void;
  setMobilePanelOpen: (open: boolean) => void;
  toggleRightPanel: () => void;
  setActiveInspectorTab: (tab: 'config' | 'runtime') => void;
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedAppId: 'supertokens-golang',
  selectedNodeId: null,
  isMobilePanelOpen: false,
  isRightPanelOpen: true,
  activeInspectorTab: 'config',
  theme: 'dark',

  setSelectedApp: (id: string) =>
    set({ selectedAppId: id, selectedNodeId: null }),

  setSelectedNode: (id: string | null) =>
    set({ selectedNodeId: id }),

  toggleMobilePanel: () =>
    set((state) => ({ isMobilePanelOpen: !state.isMobilePanelOpen })),

  setMobilePanelOpen: (open: boolean) =>
    set({ isMobilePanelOpen: open }),

  toggleRightPanel: () =>
    set((state) => ({ isRightPanelOpen: !state.isRightPanelOpen })),

  setActiveInspectorTab: (tab: 'config' | 'runtime') =>
    set({ activeInspectorTab: tab }),

  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
}));
