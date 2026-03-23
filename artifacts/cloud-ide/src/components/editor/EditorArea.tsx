import { useIdeStore } from "@/store/ide-store";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MonacoEditor } from "./MonacoEditor";

export function EditorArea() {
  const { tabs, activeTabPath, setActiveTab, closeTab } = useIdeStore();

  if (tabs.length === 0) {
    return (
      <div className="w-full h-full bg-background flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none"></div>
        <div className="text-center space-y-4 relative z-10">
          <div className="w-24 h-24 mx-auto opacity-10 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="font-mono text-muted-foreground space-y-2 text-sm">
            <p className="flex items-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + P</span> Go to File</p>
            <p className="flex items-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + Shift + F</span> Search</p>
            <p className="flex items-center gap-2"><span className="bg-white/10 px-2 py-1 rounded">Ctrl + `</span> Toggle Terminal</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-background">
      {/* Tabs */}
      <div className="flex h-9 bg-sidebar border-b border-border overflow-x-auto shrink-0 no-scrollbar">
        {tabs.map((tab) => {
          const isActive = tab.path === activeTabPath;
          return (
            <div
              key={tab.path}
              onClick={() => setActiveTab(tab.path)}
              className={cn(
                "group flex items-center gap-2 px-3 min-w-fit max-w-[200px] border-r border-border cursor-pointer select-none transition-colors relative",
                isActive ? "bg-background text-primary" : "bg-sidebar/50 text-muted-foreground hover:bg-white/5"
              )}
            >
              {isActive && <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />}
              <span className="truncate text-[13px] font-mono">{tab.name}</span>
              {tab.isDirty && !isActive && <span className="w-2 h-2 rounded-full bg-primary/60 shrink-0" />}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.path);
                }}
                className={cn(
                  "p-0.5 rounded-md hover:bg-white/10 transition-opacity",
                  isActive || tab.isDirty ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                )}
              >
                {tab.isDirty && isActive ? (
                  <span className="w-2 h-2 rounded-full bg-primary block m-1" />
                ) : (
                  <X className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
      
      {/* Editor Content */}
      <div className="flex-1 relative">
        {activeTabPath && <MonacoEditor key={activeTabPath} path={activeTabPath} />}
      </div>
    </div>
  );
}
