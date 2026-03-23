import { useEffect } from "react";
import { ActivityBar } from "@/components/layout/ActivityBar";
import { TopBar } from "@/components/layout/TopBar";
import { SidePanel } from "@/components/layout/SidePanel";
import { StatusBar } from "@/components/layout/StatusBar";
import { EditorArea } from "@/components/editor/EditorArea";
import { TerminalArea } from "@/components/terminal/TerminalArea";
import { useIdeStore } from "@/store/ide-store";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

export function IdePage() {
  const { activePanel, isTerminalOpen, toggleTerminal, addTerminalSession } = useIdeStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+` to toggle terminal
      if ((e.ctrlKey || e.metaKey) && e.key === '`') {
        e.preventDefault();
        if (isTerminalOpen) {
          toggleTerminal();
        } else {
          addTerminalSession();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isTerminalOpen, toggleTerminal, addTerminalSession]);

  return (
    <div className="flex h-screen w-screen flex-col bg-background text-foreground overflow-hidden">
      <TopBar />
      
      <div className="flex flex-1 overflow-hidden relative">
        <ActivityBar />
        
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {activePanel && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="z-10">
                <SidePanel />
              </ResizablePanel>
              <ResizableHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
            </>
          )}
          
          <ResizablePanel defaultSize={activePanel ? 80 : 100}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={isTerminalOpen ? 70 : 100}>
                <EditorArea />
              </ResizablePanel>
              
              {isTerminalOpen && (
                <>
                  <ResizableHandle className="h-1 bg-border hover:bg-primary/50 transition-colors" />
                  <ResizablePanel defaultSize={30} minSize={15}>
                    <TerminalArea />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      
      <StatusBar />
    </div>
  );
}
