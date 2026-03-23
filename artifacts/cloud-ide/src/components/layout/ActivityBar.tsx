import { Files, Search, GitBranch, Settings } from "lucide-react";
import { useIdeStore, PanelType } from "@/store/ide-store";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function ActivityBar() {
  const { activePanel, setActivePanel } = useIdeStore();

  const items: { id: PanelType; icon: React.ElementType; label: string }[] = [
    { id: 'explorer', icon: Files, label: 'Explorer (Ctrl+Shift+E)' },
    { id: 'search', icon: Search, label: 'Search (Ctrl+Shift+F)' },
    { id: 'git', icon: GitBranch, label: 'Source Control (Ctrl+Shift+G)' },
  ];

  return (
    <div className="w-12 h-full bg-sidebar border-r border-sidebar-border flex flex-col items-center py-2 justify-between shrink-0 z-20">
      <div className="flex flex-col gap-2 w-full">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;
          return (
            <Tooltip key={item.id} placement="right">
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActivePanel(item.id)}
                  className={cn(
                    "w-full aspect-square flex items-center justify-center relative group transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary" />
                  )}
                  <Icon className="w-6 h-6 stroke-[1.5]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10} className="bg-popover text-popover-foreground border-border font-mono text-xs">
                {item.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      
      <div className="flex flex-col gap-2 w-full">
        <Tooltip placement="right">
          <TooltipTrigger asChild>
            <button className="w-full aspect-square flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <Settings className="w-6 h-6 stroke-[1.5]" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={10} className="bg-popover text-popover-foreground border-border font-mono text-xs">
            Manage Settings
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
