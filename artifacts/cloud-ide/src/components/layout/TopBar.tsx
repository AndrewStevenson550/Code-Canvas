import { TerminalSquare, Play } from "lucide-react";
import { useIdeStore } from "@/store/ide-store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function getRunCommand(filePath: string): string | null {
  const name = filePath.split('/').pop() || '';
  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : '';
  switch (ext) {
    case 'js':  return `node "${name}"`;
    case 'mjs': return `node "${name}"`;
    case 'ts':  return `npx ts-node "${name}"`;
    case 'py':  return `python3 "${name}"`;
    case 'sh':  return `bash "${name}"`;
    case 'rb':  return `ruby "${name}"`;
    case 'go':  return `go run "${name}"`;
    case 'rs':  return `rustc "${name}" && ./"${name.replace('.rs', '')}"`;
    case 'php': return `php "${name}"`;
    default:    return null;
  }
}

export function TopBar() {
  const { isTerminalOpen, addTerminalSession, activeTabPath } = useIdeStore();

  const menus = ["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"];

  const handleTerminalClick = () => {
    addTerminalSession();
  };

  const handlePlay = () => {
    if (!activeTabPath) return;

    const cmd = getRunCommand(activeTabPath);
    if (!cmd) return;

    if (!isTerminalOpen) {
      addTerminalSession();
      // Small delay to let terminal mount and connect before sending command
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('ide:run', { detail: cmd }));
      }, 1200);
    } else {
      window.dispatchEvent(new CustomEvent('ide:run', { detail: cmd }));
    }
  };

  const canRun = activeTabPath ? getRunCommand(activeTabPath) !== null : false;

  return (
    <div className="h-9 w-full bg-background border-b border-border flex items-center justify-between px-2 select-none shrink-0 z-30">
      <div className="flex items-center h-full">
        <div className="flex items-center gap-2 mr-4">
          <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="hidden md:flex gap-1">
          {menus.map((menu) => (
            <div key={menu} className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 rounded cursor-default transition-colors">
              {menu}
            </div>
          ))}
        </div>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 flex items-center bg-white/5 rounded-md border border-border px-3 py-1 h-6 cursor-pointer hover:bg-white/10 transition-colors max-w-sm w-full shadow-inner">
        <span className="text-xs text-muted-foreground flex-1 text-center font-mono">Cloud IDE Workspace</span>
      </div>

      <div className="flex items-center gap-1 h-full">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handlePlay}
              disabled={!canRun}
              className={`h-full px-2 transition-colors hover:bg-white/5 ${canRun ? "text-green-400 hover:text-green-300" : "text-muted-foreground/40 cursor-not-allowed"}`}
            >
              <Play className="w-4 h-4" fill={canRun ? "currentColor" : "none"} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="font-mono text-xs">
            {canRun
              ? `Run: ${getRunCommand(activeTabPath!)}`
              : activeTabPath
              ? "Cannot run this file type"
              : "Open a file to run it"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleTerminalClick}
              className={`h-full px-2 transition-colors hover:bg-white/5 ${isTerminalOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <TerminalSquare className="w-4 h-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="font-mono text-xs">
            Toggle Terminal (Ctrl+`)
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
