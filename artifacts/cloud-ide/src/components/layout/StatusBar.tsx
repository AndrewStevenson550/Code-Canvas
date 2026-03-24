import { GitBranch, XCircle, AlertTriangle, Bell } from "lucide-react";
import { useGitStatus } from "@workspace/api-client-react";
import { useIdeStore } from "@/store/ide-store";
import { getLanguageFromExtension, getLanguageLabel } from "@/lib/utils";

export function StatusBar() {
  const { data: gitStatus } = useGitStatus();
  const { activeTabPath } = useIdeStore();

  const ext = activeTabPath ? (activeTabPath.split('.').pop() || '') : '';
  const langId = getLanguageFromExtension(ext);
  const langLabel = getLanguageLabel(ext);

  return (
    <div className="h-6 w-full bg-primary/10 border-t border-primary/20 flex items-center justify-between px-2 text-[11px] text-foreground font-mono select-none shrink-0 z-30">
      <div className="flex items-center gap-4 h-full">
        <div className="flex items-center gap-1 hover:bg-white/10 px-1 rounded cursor-pointer transition-colors h-full">
          <GitBranch className="w-3 h-3" />
          <span>{gitStatus?.branch || 'main'}</span>
          {gitStatus?.staged && gitStatus.staged.length > 0 && <span>*</span>}
        </div>
        <div className="flex items-center gap-2 hover:bg-white/10 px-1 rounded cursor-pointer transition-colors h-full">
          <div className="flex items-center gap-1"><XCircle className="w-3 h-3 text-destructive" /> 0</div>
          <div className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-yellow-500" /> 0</div>
        </div>
      </div>

      <div className="flex items-center gap-4 h-full">
        {activeTabPath && (
          <>
            <div className="flex items-center gap-2 hover:bg-white/10 px-1 rounded cursor-pointer transition-colors h-full">
              <span>Ln 1, Col 1</span>
              <span>UTF-8</span>
            </div>
            <div className="flex items-center gap-1 hover:bg-white/10 px-1 rounded cursor-pointer transition-colors h-full">
              <span>{langLabel}</span>
            </div>
          </>
        )}
        <div className="flex items-center gap-1 hover:bg-white/10 px-1 rounded cursor-pointer transition-colors h-full">
          <Bell className="w-3 h-3" />
        </div>
      </div>
    </div>
  );
}
