import { create } from 'zustand';

export type PanelType = 'explorer' | 'search' | 'git' | null;

export interface Tab {
  path: string;
  name: string;
  isDirty: boolean;
}

interface IdeState {
  // Layout State
  activePanel: PanelType;
  setActivePanel: (panel: PanelType) => void;
  
  // Editor State
  tabs: Tab[];
  activeTabPath: string | null;
  openFile: (path: string, name: string) => void;
  closeTab: (path: string) => void;
  setActiveTab: (path: string) => void;
  setTabDirty: (path: string, isDirty: boolean) => void;

  // Terminal State
  isTerminalOpen: boolean;
  toggleTerminal: () => void;
  activeTerminalId: string | null;
  setActiveTerminal: (id: string | null) => void;
}

export const useIdeStore = create<IdeState>((set, get) => ({
  activePanel: 'explorer',
  setActivePanel: (panel) => set((state) => ({ 
    activePanel: state.activePanel === panel ? null : panel 
  })),

  tabs: [],
  activeTabPath: null,
  openFile: (path, name) => set((state) => {
    const exists = state.tabs.find(t => t.path === path);
    if (exists) {
      return { activeTabPath: path };
    }
    return { 
      tabs: [...state.tabs, { path, name, isDirty: false }],
      activeTabPath: path
    };
  }),
  closeTab: (path) => set((state) => {
    const newTabs = state.tabs.filter(t => t.path !== path);
    let nextActive = state.activeTabPath;
    if (state.activeTabPath === path) {
      nextActive = newTabs.length > 0 ? newTabs[newTabs.length - 1].path : null;
    }
    return { tabs: newTabs, activeTabPath: nextActive };
  }),
  setActiveTab: (path) => set({ activeTabPath: path }),
  setTabDirty: (path, isDirty) => set((state) => ({
    tabs: state.tabs.map(t => t.path === path ? { ...t, isDirty } : t)
  })),

  isTerminalOpen: false,
  toggleTerminal: () => set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),
  activeTerminalId: null,
  setActiveTerminal: (id) => set({ activeTerminalId: id }),
}));
