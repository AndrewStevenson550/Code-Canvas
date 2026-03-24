import { useRef, useState, useCallback, useEffect } from "react";
import { useIdeStore } from "@/store/ide-store";
import { X, Pin, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MonacoEditor } from "./MonacoEditor";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

// File type color dots — matches VS Code icon colours
const EXT_COLORS: Record<string, string> = {
  js: '#f7df1e', mjs: '#f7df1e', cjs: '#f7df1e', jsx: '#61dafb',
  ts: '#3178c6', tsx: '#61dafb',
  py: '#3776ab', rb: '#cc342d', php: '#777bb4', pl: '#0298c3',
  java: '#f89820', kt: '#7f52ff', scala: '#dc322f', groovy: '#4298b8',
  cs: '#9b4f96', vb: '#00539c', fs: '#378bba',
  go: '#00add8', rs: '#dea584', cpp: '#659ad2', cc: '#659ad2',
  c: '#a8b9cc', h: '#a8b9cc', hpp: '#659ad2',
  swift: '#fa7343', dart: '#0175c2',
  zig: '#f7a41d',
  html: '#e34f26', htm: '#e34f26', css: '#264de4', scss: '#cf649a', less: '#1d365d',
  json: '#fbc02d', yaml: '#cb171e', yml: '#cb171e', toml: '#9c4121', xml: '#f16529',
  md: '#ccc', mdx: '#1b1f27',
  sql: '#00758f', sh: '#89e051', bash: '#89e051',
  r: '#276dc3', lua: '#000080', dockerfile: '#0db7ed',
  tf: '#7b42bc', graphql: '#e10098', proto: '#68a063',
};

function FileIcon({ name }: { name: string }) {
  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() ?? '' : '';
  const color = EXT_COLORS[ext] ?? '#9ca3af';
  return (
    <span
      className="w-2 h-2 rounded-sm shrink-0 inline-block"
      style={{ backgroundColor: color }}
    />
  );
}

export function EditorArea() {
  const {
    tabs, activeTabPath,
    setActiveTab, closeTab,
    closeOtherTabs, closeTabsToRight, closeAllTabs, closeSavedTabs,
    pinTab, unpinTab, promotePreview, reorderTabs,
  } = useIdeStore();

  const tabBarRef = useRef<HTMLDivElement>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Track scroll arrow visibility
  const updateScrollState = useCallback(() => {
    const el = tabBarRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = tabBarRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState);
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', updateScrollState); ro.disconnect(); };
  }, [tabs, updateScrollState]);

  // Scroll active tab into view when switching
  useEffect(() => {
    if (!activeTabPath || !tabBarRef.current) return;
    const activeEl = tabBarRef.current.querySelector(`[data-path="${CSS.escape(activeTabPath)}"]`);
    activeEl?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [activeTabPath]);

  // Ctrl+W to close active tab
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
        e.preventDefault();
        if (activeTabPath) closeTab(activeTabPath);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeTabPath, closeTab]);

  const scrollBy = (dir: 'left' | 'right') => {
    tabBarRef.current?.scrollBy({ left: dir === 'left' ? -150 : 150, behavior: 'smooth' });
  };

  // Drag handlers
  const onDragStart = (e: React.DragEvent, idx: number) => {
    setDragFrom(idx);
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(idx);
  };
  const onDrop = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragFrom !== null && dragFrom !== idx) reorderTabs(dragFrom, idx);
    setDragFrom(null);
    setDragOver(null);
  };
  const onDragEnd = () => { setDragFrom(null); setDragOver(null); };

  if (tabs.length === 0) {
    return (
      <div className="w-full h-full bg-background flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />
        <div className="text-center space-y-4 relative z-10">
          <div className="w-24 h-24 mx-auto opacity-10">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="font-mono text-muted-foreground space-y-2 text-sm">
            <p className="flex items-center justify-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + P</span> Go to File</p>
            <p className="flex items-center justify-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + Shift + F</span> Search</p>
            <p className="flex items-center justify-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + `</span> Toggle Terminal</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* ── Tab bar ── */}
      <div className="flex h-[35px] bg-[#1e1f23] border-b border-border shrink-0 relative">

        {/* Left scroll arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scrollBy('left')}
            className="shrink-0 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground bg-[#1e1f23] border-r border-border z-10 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Scrollable tab list */}
        <div
          ref={tabBarRef}
          className="flex flex-1 overflow-x-auto"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {tabs.map((tab, idx) => {
            const isActive = tab.path === activeTabPath;
            const isDragTarget = dragOver === idx && dragFrom !== idx;

            return (
              <ContextMenu key={tab.path}>
                <ContextMenuTrigger asChild>
                  <div
                    data-path={tab.path}
                    draggable
                    onDragStart={(e) => onDragStart(e, idx)}
                    onDragOver={(e) => onDragOver(e, idx)}
                    onDrop={(e) => onDrop(e, idx)}
                    onDragEnd={onDragEnd}
                    onClick={() => { setActiveTab(tab.path); promotePreview(tab.path); }}
                    onDoubleClick={() => promotePreview(tab.path)}
                    onMouseDown={(e) => {
                      // Middle-click closes tab
                      if (e.button === 1) { e.preventDefault(); closeTab(tab.path); }
                    }}
                    className={cn(
                      "group relative flex items-center gap-1.5 px-3 h-full cursor-pointer select-none transition-colors border-r border-border shrink-0 max-w-[200px]",
                      isActive
                        ? "bg-background text-foreground"
                        : "bg-[#1e1f23] text-muted-foreground hover:bg-[#2a2b30] hover:text-foreground",
                      isDragTarget && "bg-primary/20",
                    )}
                    style={{ minWidth: 80 }}
                  >
                    {/* Top active border */}
                    {isActive && (
                      <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary" />
                    )}

                    {/* Pin indicator */}
                    {tab.isPinned && (
                      <Pin className="w-3 h-3 shrink-0 text-muted-foreground rotate-45" />
                    )}

                    {/* File colour dot */}
                    {!tab.isPinned && <FileIcon name={tab.name} />}

                    {/* Filename — italic when preview */}
                    <span
                      className={cn(
                        "truncate text-[13px]",
                        tab.isPreview ? "italic" : "",
                        isActive ? "font-medium" : "",
                      )}
                    >
                      {tab.name}
                    </span>

                    {/* Close / dirty button */}
                    {!tab.isPinned && (
                      <button
                        onClick={(e) => { e.stopPropagation(); closeTab(tab.path); }}
                        onMouseDown={(e) => e.stopPropagation()}
                        title={tab.isDirty ? "Unsaved changes" : "Close"}
                        className={cn(
                          "ml-auto shrink-0 w-4 h-4 flex items-center justify-center rounded hover:bg-white/15 transition-all",
                          isActive || tab.isDirty ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                        )}
                      >
                        {tab.isDirty ? (
                          // Filled dot for unsaved — X on hover (like VS Code)
                          <span className="relative flex items-center justify-center w-full h-full group/dirty">
                            <span className="w-2 h-2 rounded-full bg-foreground/70 group-hover/dirty:hidden" />
                            <X className="w-3.5 h-3.5 hidden group-hover/dirty:block" />
                          </span>
                        ) : (
                          <X className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </ContextMenuTrigger>

                {/* Right-click context menu */}
                <ContextMenuContent className="w-56 bg-card border-border font-mono text-xs">
                  <ContextMenuItem onClick={() => closeTab(tab.path)} disabled={tab.isPinned}>
                    Close
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => closeOtherTabs(tab.path)}>
                    Close Others
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => closeTabsToRight(tab.path)}>
                    Close to the Right
                  </ContextMenuItem>
                  <ContextMenuItem onClick={closeSavedTabs}>
                    Close Saved
                  </ContextMenuItem>
                  <ContextMenuItem onClick={closeAllTabs}>
                    Close All
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  {tab.isPinned ? (
                    <ContextMenuItem onClick={() => unpinTab(tab.path)}>
                      <Pin className="w-3 h-3 mr-2" /> Unpin Tab
                    </ContextMenuItem>
                  ) : (
                    <ContextMenuItem onClick={() => pinTab(tab.path)}>
                      <Pin className="w-3 h-3 mr-2 rotate-45" /> Pin Tab
                    </ContextMenuItem>
                  )}
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    onClick={() => navigator.clipboard.writeText(tab.path)}
                  >
                    Copy Path
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            );
          })}
        </div>

        {/* Right scroll arrow */}
        {canScrollRight && (
          <button
            onClick={() => scrollBy('right')}
            className="shrink-0 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground bg-[#1e1f23] border-l border-border z-10 transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ── Breadcrumb path ── */}
      {activeTabPath && (
        <div className="h-[22px] px-3 flex items-center gap-1 bg-background border-b border-border/40 shrink-0">
          {activeTabPath.split('/').map((segment, i, arr) => (
            <span key={i} className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
              {i > 0 && <span className="opacity-40">›</span>}
              <span className={i === arr.length - 1 ? "text-foreground" : ""}>{segment}</span>
            </span>
          ))}
        </div>
      )}

      {/* ── Editor ── */}
      <div className="flex-1 relative overflow-hidden">
        {tabs.map((tab) => {
          const isActive = tab.path === activeTabPath;
          return (
            <div
              key={tab.path}
              className="absolute inset-0"
              style={{
                visibility: isActive ? 'visible' : 'hidden',
                pointerEvents: isActive ? 'auto' : 'none',
                zIndex: isActive ? 1 : 0,
              }}
            >
              <MonacoEditor path={tab.path} isActive={isActive} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
