import { useIdeStore } from "@/store/ide-store";
import { FileTree } from "@/components/explorer/FileTree";
import { GitPanel } from "@/components/git/GitPanel";
import { Search } from "lucide-react";

export function SidePanel() {
  const { activePanel } = useIdeStore();

  if (!activePanel) return null;

  return (
    <div className="h-full w-full bg-sidebar border-r border-border overflow-hidden shadow-2xl flex flex-col relative z-10">
      {activePanel === 'explorer' && <FileTree />}
      {activePanel === 'git' && <GitPanel />}
      {activePanel === 'search' && (
        <div className="p-4 flex flex-col gap-4">
          <span className="font-semibold text-xs tracking-wider text-muted-foreground uppercase">SEARCH</span>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              className="w-full bg-background border border-border rounded-md pl-8 pr-3 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Search workspaces..." 
            />
          </div>
          <p className="text-xs text-muted-foreground">Press Enter to search across all files.</p>
        </div>
      )}
    </div>
  );
}
