import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type PanelType = 'explorer' | 'search' | 'git' | null;

export interface Tab {
  path: string;
  name: string;
  isDirty: boolean;
  isPinned: boolean;
  isPreview: boolean;
}

export interface TerminalSession {
  id: string;
  name: string;
}

interface IdeState {
  // Layout
  activePanel: PanelType;
  setActivePanel: (panel: PanelType) => void;

  // Global dialogs
  newFileDialogOpen: boolean;
  setNewFileDialogOpen: (open: boolean) => void;

  // Editor tabs
  tabs: Tab[];
  activeTabPath: string | null;
  openFile: (path: string, name: string, preview?: boolean) => void;
  closeTab: (path: string) => void;
  closeOtherTabs: (path: string) => void;
  closeTabsToRight: (path: string) => void;
  closeAllTabs: () => void;
  closeSavedTabs: () => void;
  setActiveTab: (path: string) => void;
  setTabDirty: (path: string, isDirty: boolean) => void;
  pinTab: (path: string) => void;
  unpinTab: (path: string) => void;
  promotePreview: (path: string) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;

  // Terminal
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
  setActivePanel: (panel) => set((s) => ({
    activePanel: s.activePanel === panel ? null : panel,
  })),

  newFileDialogOpen: false,
  setNewFileDialogOpen: (open) => set({ newFileDialogOpen: open }),

  tabs: [],
  activeTabPath: null,

  openFile: (path, name, preview = false) => set((s) => {
    const existingIndex = s.tabs.findIndex(t => t.path === path);
    if (existingIndex !== -1) {
      const tab = s.tabs[existingIndex];
      // If opening a preview tab permanently (double-click)
      if (!preview && tab.isPreview) {
        const updated = s.tabs.map(t =>
          t.path === path ? { ...t, isPreview: false } : t
        );
        return { tabs: updated, activeTabPath: path };
      }
      return { activeTabPath: path };
    }

    // If there's an existing preview tab, replace it
    if (preview) {
      const previewIdx = s.tabs.findIndex(t => t.isPreview);
      if (previewIdx !== -1) {
        const updated = [...s.tabs];
        updated[previewIdx] = { path, name, isDirty: false, isPinned: false, isPreview: true };
        return { tabs: updated, activeTabPath: path };
      }
    }

    return {
      tabs: [...s.tabs, { path, name, isDirty: false, isPinned: false, isPreview: preview }],
      activeTabPath: path,
    };
  }),

  closeTab: (path) => set((s) => {
    const tab = s.tabs.find(t => t.path === path);
    if (tab?.isPinned) return s; // pinned tabs can't be closed with X
    const newTabs = s.tabs.filter(t => t.path !== path);
    let nextActive = s.activeTabPath;
    if (s.activeTabPath === path) {
      const idx = s.tabs.findIndex(t => t.path === path);
      nextActive = newTabs.length > 0
        ? (newTabs[idx] ?? newTabs[idx - 1])?.path ?? null
        : null;
    }
    return { tabs: newTabs, activeTabPath: nextActive };
  }),

  closeOtherTabs: (path) => set((s) => {
    const newTabs = s.tabs.filter(t => t.path === path || t.isPinned);
    return { tabs: newTabs, activeTabPath: path };
  }),

  closeTabsToRight: (path) => set((s) => {
    const idx = s.tabs.findIndex(t => t.path === path);
    const newTabs = s.tabs.filter((_, i) => i <= idx || s.tabs[i].isPinned);
    const active = newTabs.find(t => t.path === s.activeTabPath)
      ? s.activeTabPath
      : path;
    return { tabs: newTabs, activeTabPath: active };
  }),

  closeAllTabs: () => set((s) => {
    const pinned = s.tabs.filter(t => t.isPinned);
    return { tabs: pinned, activeTabPath: pinned[0]?.path ?? null };
  }),

  closeSavedTabs: () => set((s) => {
    const newTabs = s.tabs.filter(t => t.isDirty || t.isPinned);
    const active = newTabs.find(t => t.path === s.activeTabPath)
      ? s.activeTabPath
      : newTabs[newTabs.length - 1]?.path ?? null;
    return { tabs: newTabs, activeTabPath: active };
  }),

  setActiveTab: (path) => set({ activeTabPath: path }),

  setTabDirty: (path, isDirty) => set((s) => ({
    tabs: s.tabs.map(t =>
      t.path === path
        ? { ...t, isDirty, isPreview: isDirty ? false : t.isPreview }
        : t
    ),
  })),

  pinTab: (path) => set((s) => {
    const tabIdx = s.tabs.findIndex(t => t.path === path);
    if (tabIdx === -1) return s;
    const tab = { ...s.tabs[tabIdx], isPinned: true, isPreview: false };
    const pinned = s.tabs.filter((_, i) => i !== tabIdx && s.tabs[i].isPinned);
    const rest = s.tabs.filter((_, i) => i !== tabIdx && !s.tabs[i].isPinned);
    return { tabs: [...pinned, tab, ...rest] };
  }),

  unpinTab: (path) => set((s) => ({
    tabs: s.tabs.map(t => t.path === path ? { ...t, isPinned: false } : t),
  })),

  promotePreview: (path) => set((s) => ({
    tabs: s.tabs.map(t => t.path === path ? { ...t, isPreview: false } : t),
  })),

  reorderTabs: (fromIndex, toIndex) => set((s) => {
    const tabs = [...s.tabs];
    const [moved] = tabs.splice(fromIndex, 1);
    tabs.splice(toIndex, 0, moved);
    return { tabs };
  }),

  isTerminalOpen: false,
  toggleTerminal: () => set((s) => ({ isTerminalOpen: !s.isTerminalOpen })),

  terminalSessions: [],
  activeTerminalId: null,

  addTerminalSession: () => {
    const id = uuidv4();
    set((s) => ({
      terminalSessions: [...s.terminalSessions, { id, name: 'bash' }],
      activeTerminalId: id,
      isTerminalOpen: true,
    }));
    return id;
  },

  removeTerminalSession: (id) => set((s) => {
    const remaining = s.terminalSessions.filter(x => x.id !== id);
    const nextActive = s.activeTerminalId === id
      ? (remaining[remaining.length - 1]?.id ?? null)
      : s.activeTerminalId;
    return {
      terminalSessions: remaining,
      activeTerminalId: nextActive,
      isTerminalOpen: remaining.length > 0 ? s.isTerminalOpen : false,
    };
  }),

  setActiveTerminal: (id) => set({ activeTerminalId: id }),
}));
