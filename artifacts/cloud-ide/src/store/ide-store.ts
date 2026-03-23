import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type PanelType = 'explorer' | 'search' | 'git' | null;

export interface Tab {
  path: string;
  name: string;
  isDirty: boolean;
}

export interface TerminalSession {
  id: string;
  name: string;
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
  terminalSessions: TerminalSession[];
  activeTerminalId: string | null;
  addTerminalSession: () => string;
  removeTerminalSession: (id: string) => void;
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
      const closedIndex = state.tabs.findIndex(t => t.path === path);
      if (newTabs.length > 0) {
        nextActive = newTabs[Math.max(0, closedIndex - 1)].path;
      } else {
        nextActive = null;
      }
    }
    return { tabs: newTabs, activeTabPath: nextActive };
  }),
  setActiveTab: (path) => set({ activeTabPath: path }),
  setTabDirty: (path, isDirty) => set((state) => ({
    tabs: state.tabs.map(t => t.path === path ? { ...t, isDirty } : t)
  })),

  isTerminalOpen: false,
  toggleTerminal: () => set((state) => {
    const next = !state.isTerminalOpen;
    // Auto-create a session when opening for the first time
    if (next && state.terminalSessions.length === 0) {
      const id = uuidv4();
      return { 
        isTerminalOpen: next,
        terminalSessions: [{ id, name: 'bash' }],
        activeTerminalId: id,
      };
    }
    return { isTerminalOpen: next };
  }),

  terminalSessions: [],
  activeTerminalId: null,
  addTerminalSession: () => {
    const id = uuidv4();
    set((state) => ({
      terminalSessions: [...state.terminalSessions, { id, name: 'bash' }],
      activeTerminalId: id,
      isTerminalOpen: true,
    }));
    return id;
  },
  removeTerminalSession: (id) => set((state) => {
    const remaining = state.terminalSessions.filter(s => s.id !== id);
    let nextActive = state.activeTerminalId;
    if (state.activeTerminalId === id) {
      nextActive = remaining.length > 0 ? remaining[remaining.length - 1].id : null;
    }
    return { 
      terminalSessions: remaining,
      activeTerminalId: nextActive,
      isTerminalOpen: remaining.length > 0 ? state.isTerminalOpen : false,
    };
  }),
  setActiveTerminal: (id) => set({ activeTerminalId: id }),
}));
