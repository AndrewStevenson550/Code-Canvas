import { TerminalSquare, Play, X, Minus, Square } from "lucide-react";

export function TopBar() {
  const menus = ["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"];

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
        <button className="h-full px-2 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
          <Play className="w-4 h-4" />
        </button>
        <button className="h-full px-2 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
          <TerminalSquare className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
