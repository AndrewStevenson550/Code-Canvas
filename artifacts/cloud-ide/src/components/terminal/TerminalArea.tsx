import { useEffect } from "react";
import { useIdeStore } from "@/store/ide-store";
import { useCreateTerminal, useListTerminals, useKillTerminal, getListTerminalsQueryKey } from "@workspace/api-client-react";
import { Plus, X, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { XTermWrapper } from "./XTermWrapper";
import { useQueryClient } from "@tanstack/react-query";

export function TerminalArea() {
  const { isTerminalOpen, toggleTerminal, activeTerminalId, setActiveTerminal } = useIdeStore();
  const { data } = useListTerminals();
  const createTerm = useCreateTerminal();
  const killTerm = useKillTerminal();
  const queryClient = useQueryClient();

  const sessions = data?.sessions || [];

  // Create initial terminal if none exist
  useEffect(() => {
    if (isTerminalOpen && sessions.length === 0 && !createTerm.isPending) {
      handleCreateTerminal();
    }
  }, [isTerminalOpen, sessions.length]);

  // Set active terminal to first one if none selected
  useEffect(() => {
    if (sessions.length > 0 && !activeTerminalId) {
      setActiveTerminal(sessions[0].sessionId);
    }
  }, [sessions, activeTerminalId]);

  const handleCreateTerminal = async () => {
    const res = await createTerm.mutateAsync({ data: { cwd: '/workspace' } });
    queryClient.invalidateQueries({ queryKey: getListTerminalsQueryKey() });
    setActiveTerminal(res.sessionId);
  };

  const handleKillTerminal = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await killTerm.mutateAsync({ params: { sessionId: id } });
    queryClient.invalidateQueries({ queryKey: getListTerminalsQueryKey() });
    if (activeTerminalId === id) {
      setActiveTerminal(sessions.length > 1 ? sessions[0].sessionId : null);
    }
  };

  if (!isTerminalOpen) return null;

  return (
    <div className="w-full h-full flex flex-col bg-card border-t border-border relative z-20">
      <div className="h-9 flex items-center justify-between px-4 border-b border-border shrink-0 bg-sidebar">
        <div className="flex h-full">
          {sessions.map((t, i) => {
            const isActive = t.sessionId === activeTerminalId;
            return (
              <div 
                key={t.sessionId}
                onClick={() => setActiveTerminal(t.sessionId)}
                className={cn(
                  "flex items-center gap-2 px-3 h-full border-r border-border cursor-pointer transition-colors relative",
                  isActive ? "bg-background text-primary" : "text-muted-foreground hover:bg-white/5"
                )}
              >
                {isActive && <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />}
                <TerminalSquare className="w-3.5 h-3.5" />
                <span className="text-xs font-mono truncate">bash - {i+1}</span>
                <button 
                  onClick={(e) => handleKillTerminal(t.sessionId, e)}
                  className="hover:bg-white/10 p-0.5 rounded transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
          <button 
            onClick={handleCreateTerminal}
            className="px-2 hover:bg-white/5 text-muted-foreground transition-colors h-full flex items-center justify-center"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTerminal} className="p-1 hover:bg-white/10 rounded text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 relative bg-background p-2">
        {activeTerminalId && <XTermWrapper key={activeTerminalId} sessionId={activeTerminalId} />}
      </div>
    </div>
  );
}
