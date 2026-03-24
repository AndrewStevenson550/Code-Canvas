import { TerminalSquare, Play } from "lucide-react";
import { useIdeStore } from "@/store/ide-store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface RunConfig {
  cmd: string;
  label: string;
}

function getRunConfig(filePath: string): RunConfig | null {
  const name = filePath.split('/').pop() || '';
  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : '';
  const base = name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : name;

  switch (ext) {
    // Interpreted
    case 'py':   return { cmd: `python3 "${name}"`, label: 'Python' };
    case 'js':
    case 'mjs':  return { cmd: `node "${name}"`, label: 'JavaScript' };
    case 'ts':   return { cmd: `npx ts-node "${name}"`, label: 'TypeScript' };
    case 'rb':   return { cmd: `ruby "${name}"`, label: 'Ruby' };
    case 'php':  return { cmd: `php "${name}"`, label: 'PHP' };
    case 'pl':
    case 'pm':   return { cmd: `perl "${name}"`, label: 'Perl' };
    case 'r':
    case 'R':    return { cmd: `Rscript "${name}"`, label: 'R' };
    case 'dart': return { cmd: `dart run "${name}"`, label: 'Dart' };
    case 'sh':
    case 'bash': return { cmd: `bash "${name}"`, label: 'Shell' };
    case 'lua':  return { cmd: `lua "${name}"`, label: 'Lua' };

    // SQL via sqlite3
    case 'sql':  return { cmd: `sqlite3 < "${name}"`, label: 'SQL' };

    // Go - has built-in run
    case 'go':   return { cmd: `go run "${name}"`, label: 'Go' };

    // Zig - has built-in run
    case 'zig':  return { cmd: `zig run "${name}"`, label: 'Zig' };

    // Swift
    case 'swift': return { cmd: `swift "${name}"`, label: 'Swift' };

    // Java - compile + run (class name = filename)
    case 'java': return {
      cmd: `javac "${name}" && java "${base}"`,
      label: 'Java',
    };

    // C - compile + run
    case 'c':
    case 'h':    return {
      cmd: `gcc "${name}" -o /tmp/_c_out -lm && /tmp/_c_out`,
      label: 'C',
    };

    // C++ - compile + run
    case 'cpp':
    case 'cc':
    case 'cxx':  return {
      cmd: `g++ "${name}" -o /tmp/_cpp_out -std=c++17 && /tmp/_cpp_out`,
      label: 'C++',
    };

    // Rust - compile + run
    case 'rs':   return {
      cmd: `rustc "${name}" -o /tmp/_rs_out 2>&1 && /tmp/_rs_out`,
      label: 'Rust',
    };

    // C# via dotnet-script
    case 'cs':   return {
      cmd: `tmpdir=$(mktemp -d) && cp "${name}" "$tmpdir/Program.cs" && cd "$tmpdir" && dotnet new console --force -n tmp > /dev/null 2>&1 && cp "${name}" "$tmpdir/Program.cs" && dotnet run && cd -`,
      label: 'C#',
    };

    // Kotlin - compile + run jar
    case 'kt':   return {
      cmd: `kotlinc "${name}" -include-runtime -d /tmp/_kt.jar 2>/dev/null && java -jar /tmp/_kt.jar`,
      label: 'Kotlin',
    };

    // Scala - direct run
    case 'scala':
    case 'sc':   return {
      cmd: `scala "${name}"`,
      label: 'Scala',
    };

    default: return null;
  }
}

export function TopBar() {
  const { isTerminalOpen, addTerminalSession, activeTabPath } = useIdeStore();

  const menus = ["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"];

  const runConfig = activeTabPath ? getRunConfig(activeTabPath) : null;

  const handlePlay = () => {
    if (!runConfig) return;

    if (!isTerminalOpen) {
      addTerminalSession();
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('ide:run', { detail: runConfig.cmd }));
      }, 1400);
    } else {
      window.dispatchEvent(new CustomEvent('ide:run', { detail: runConfig.cmd }));
    }
  };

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
              disabled={!runConfig}
              className={`h-full px-2 transition-colors hover:bg-white/5 ${runConfig ? "text-green-400 hover:text-green-300" : "text-muted-foreground/30 cursor-not-allowed"}`}
            >
              <Play className="w-4 h-4" fill={runConfig ? "currentColor" : "none"} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="font-mono text-xs max-w-xs">
            {runConfig
              ? `Run ${runConfig.label}: ${runConfig.cmd}`
              : activeTabPath
              ? "Cannot run this file type"
              : "Open a file to run it"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={addTerminalSession}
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
