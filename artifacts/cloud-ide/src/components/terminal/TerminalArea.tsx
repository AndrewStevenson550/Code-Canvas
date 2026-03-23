import { useIdeStore } from "@/store/ide-store";
import { Plus, X, TerminalSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { XTermWrapper } from "./XTermWrapper";

export function TerminalArea() {
  const { 
    isTerminalOpen, 
    toggleTerminal, 
    terminalSessions, 
    activeTerminalId, 
    addTerminalSession, 
    removeTerminalSession,
    setActiveTerminal,
  } = useIdeStore();

  const handleClose = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeTerminalSession(id);
  };

  if (!isTerminalOpen) return null;

  return (
    <div className="w-full h-full flex flex-col bg-[#1a1b1e] border-t border-[#2d2d30]">
      {/* Tab bar */}
      <div className="h-9 flex items-center justify-between shrink-0 bg-[#252526] border-b border-[#2d2d30]">
        <div className="flex h-full overflow-x-auto">
          {terminalSessions.map((session, i) => {
            const isActive = session.id === activeTerminalId;
            return (
              <button
                key={session.id}
                onClick={() => setActiveTerminal(session.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 h-full border-r border-[#2d2d30] transition-colors whitespace-nowrap relative text-xs font-mono",
                  isActive
                    ? "bg-[#1e1e1e] text-[#007acc]"
                    : "text-[#8c8c8c] hover:bg-[#2a2d2e] hover:text-[#cccccc]"
                )}
              >
                {isActive && <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#007acc]" />}
                <TerminalSquare className="w-3.5 h-3.5 shrink-0" />
                <span>bash — {i + 1}</span>
                <span
                  role="button"
                  onClick={(e) => handleClose(session.id, e)}
                  className="ml-1 p-0.5 rounded hover:bg-white/10 transition-colors text-[#8c8c8c] hover:text-white"
                >
                  <X className="w-3 h-3" />
                </span>
              </button>
            );
          })}

          {/* New terminal button */}
          <button
            onClick={() => addTerminalSession()}
            className="px-2 h-full flex items-center text-[#8c8c8c] hover:text-[#cccccc] hover:bg-[#2a2d2e] transition-colors"
            title="New Terminal"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Close panel button */}
        <button
          onClick={toggleTerminal}
          className="px-2 h-full flex items-center text-[#8c8c8c] hover:text-[#cccccc] hover:bg-[#2a2d2e] transition-colors"
          title="Close Terminal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Terminal content */}
      <div className="flex-1 relative overflow-hidden">
        {terminalSessions.map((session) => (
          <div
            key={session.id}
            className={cn(
              "absolute inset-0",
              session.id === activeTerminalId ? "block" : "hidden"
            )}
          >
            <XTermWrapper sessionId={session.id} />
          </div>
        ))}
        {terminalSessions.length === 0 && (
          <div className="flex items-center justify-center h-full text-[#8c8c8c] text-sm">
            No terminal sessions. Click <Plus className="w-3 h-3 mx-1" /> to create one.
          </div>
        )}
      </div>
    </div>
  );
}
