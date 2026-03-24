import { TerminalSquare, Play } from "lucide-react";
import { useIdeStore } from "@/store/ide-store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
} from "@/components/ui/menubar";

interface RunConfig {
  cmd: string;
  label: string;
}

function getRunConfig(filePath: string): RunConfig | null {
  const name = filePath.split('/').pop() || '';
  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : '';
  const base = name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : name;

  switch (ext) {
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
    case 'sql':  return { cmd: `sqlite3 < "${name}"`, label: 'SQL' };
    case 'go':   return { cmd: `go run "${name}"`, label: 'Go' };
    case 'zig':  return { cmd: `zig run "${name}"`, label: 'Zig' };
    case 'swift': return { cmd: `swift "${name}"`, label: 'Swift' };
    case 'java': return { cmd: `javac "${name}" && java "${base}"`, label: 'Java' };
    case 'c':
    case 'h':    return { cmd: `gcc "${name}" -o /tmp/_c_out -lm && /tmp/_c_out`, label: 'C' };
    case 'cpp':
    case 'cc':
    case 'cxx':  return { cmd: `g++ "${name}" -o /tmp/_cpp_out -std=c++17 && /tmp/_cpp_out`, label: 'C++' };
    case 'rs':   return { cmd: `rustc "${name}" -o /tmp/_rs_out 2>&1 && /tmp/_rs_out`, label: 'Rust' };
    case 'cs':   return {
      cmd: `tmpdir=$(mktemp -d) && cp "${name}" "$tmpdir/Program.cs" && cd "$tmpdir" && dotnet new console --force -n tmp > /dev/null 2>&1 && cp "${name}" "$tmpdir/Program.cs" && dotnet run && cd -`,
      label: 'C#',
    };
    case 'kt':   return { cmd: `kotlinc "${name}" -include-runtime -d /tmp/_kt.jar 2>/dev/null && java -jar /tmp/_kt.jar`, label: 'Kotlin' };
    case 'scala':
    case 'sc':   return { cmd: `scala "${name}"`, label: 'Scala' };
    default: return null;
  }
}

function cmd(command: string) {
  window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: command }));
}

export function TopBar() {
  const {
    isTerminalOpen,
    addTerminalSession,
    activeTabPath,
    tabs,
    closeTab,
    setNewFileDialogOpen,
  } = useIdeStore();

  const runConfig = activeTabPath ? getRunConfig(activeTabPath) : null;
  const dirtyTabs = tabs.filter(t => t.isDirty);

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

  const handleSave = () => cmd('save');
  const handleSaveAll = () => {
    dirtyTabs.forEach(() => cmd('save'));
  };

  const closeActiveTab = () => {
    if (activeTabPath) closeTab(activeTabPath);
  };

  const closeAllTabs = () => {
    [...tabs].forEach(t => closeTab(t.path));
  };

  const closeSavedTabs = () => {
    tabs.filter(t => !t.isDirty).forEach(t => closeTab(t.path));
  };

  return (
    <div className="h-9 w-full bg-background border-b border-border flex items-center justify-between select-none shrink-0 z-30">
      <div className="flex items-center h-full">
        <div className="flex items-center gap-2 mx-3">
          <svg className="w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <Menubar className="border-none bg-transparent shadow-none h-full p-0 gap-0">

          {/* ── FILE ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              File
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={() => setNewFileDialogOpen(true)}>
                New File <MenubarShortcut>Ctrl+N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => {
                setNewFileDialogOpen(true);
              }}>
                New Folder
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={handleSave} disabled={!activeTabPath}>
                Save <MenubarShortcut>Ctrl+S</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={handleSave} disabled={!activeTabPath}>
                Save As… <MenubarShortcut>Ctrl+Shift+S</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={handleSaveAll} disabled={dirtyTabs.length === 0}>
                Save All <MenubarShortcut>Ctrl+K S</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={closeActiveTab} disabled={!activeTabPath}>
                Close Editor <MenubarShortcut>Ctrl+W</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={closeSavedTabs} disabled={tabs.filter(t => !t.isDirty).length === 0}>
                Close Saved
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={closeAllTabs} disabled={tabs.length === 0}>
                Close All
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── EDIT ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Edit
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('undo')} disabled={!activeTabPath}>
                Undo <MenubarShortcut>Ctrl+Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('redo')} disabled={!activeTabPath}>
                Redo <MenubarShortcut>Ctrl+Shift+Z</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('cut')} disabled={!activeTabPath}>
                Cut <MenubarShortcut>Ctrl+X</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('copy')} disabled={!activeTabPath}>
                Copy <MenubarShortcut>Ctrl+C</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('paste')} disabled={!activeTabPath}>
                Paste <MenubarShortcut>Ctrl+V</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('find')} disabled={!activeTabPath}>
                Find <MenubarShortcut>Ctrl+F</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('replace')} disabled={!activeTabPath}>
                Replace <MenubarShortcut>Ctrl+H</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('selectAll')} disabled={!activeTabPath}>
                Select All <MenubarShortcut>Ctrl+A</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('comment')} disabled={!activeTabPath}>
                Toggle Line Comment <MenubarShortcut>Ctrl+/</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('format')} disabled={!activeTabPath}>
                Format Document <MenubarShortcut>Shift+Alt+F</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger className="text-xs">Folding</MenubarSubTrigger>
                <MenubarSubContent className="bg-[#1e1f24] border-[#3c3f46] text-xs">
                  <MenubarItem className="text-xs" onClick={() => cmd('fold')}>
                    Fold <MenubarShortcut>Ctrl+Shift+[</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem className="text-xs" onClick={() => cmd('unfold')}>
                    Unfold <MenubarShortcut>Ctrl+Shift+]</MenubarShortcut>
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>

          {/* ── SELECTION (static label) ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Selection
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={() => cmd('selectAll')} disabled={!activeTabPath}>
                Select All <MenubarShortcut>Ctrl+A</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'expandSelection' }));
              }}>
                Expand Selection <MenubarShortcut>Shift+Alt+→</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'shrinkSelection' }));
              }}>
                Shrink Selection <MenubarShortcut>Shift+Alt+←</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'addCursorAbove' }));
              }}>
                Add Cursor Above <MenubarShortcut>Ctrl+Alt+↑</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'addCursorBelow' }));
              }}>
                Add Cursor Below <MenubarShortcut>Ctrl+Alt+↓</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'selectAllOccurrences' }));
              }}>
                Select All Occurrences <MenubarShortcut>Ctrl+Shift+L</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── VIEW ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              View
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={addTerminalSession}>
                Terminal <MenubarShortcut>Ctrl+`</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" onClick={() => {
                useIdeStore.getState().setActivePanel('explorer');
              }}>
                Explorer <MenubarShortcut>Ctrl+Shift+E</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => {
                useIdeStore.getState().setActivePanel('search');
              }}>
                Search <MenubarShortcut>Ctrl+Shift+F</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" onClick={() => {
                useIdeStore.getState().setActivePanel('git');
              }}>
                Source Control <MenubarShortcut>Ctrl+Shift+G</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── GO ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Go
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'goToLine' }));
              }}>
                Go to Line / Column… <MenubarShortcut>Ctrl+G</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'goToDefinition' }));
              }}>
                Go to Definition <MenubarShortcut>F12</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'goToSymbol' }));
              }}>
                Go to Symbol… <MenubarShortcut>Ctrl+Shift+O</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'nextError' }));
              }}>
                Next Problem <MenubarShortcut>F8</MenubarShortcut>
              </MenubarItem>
              <MenubarItem className="text-xs gap-2" disabled={!activeTabPath} onClick={() => {
                window.dispatchEvent(new CustomEvent('ide:editor-cmd', { detail: 'prevError' }));
              }}>
                Previous Problem <MenubarShortcut>Shift+F8</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── RUN ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Run
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={handlePlay} disabled={!runConfig}>
                Run File <MenubarShortcut>F5</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── TERMINAL ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Terminal
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={addTerminalSession}>
                New Terminal <MenubarShortcut>Ctrl+`</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          {/* ── HELP ── */}
          <MenubarMenu>
            <MenubarTrigger className="h-full rounded-none px-3 py-0 text-xs font-normal text-muted-foreground data-[state=open]:bg-white/10 data-[state=open]:text-foreground hover:bg-white/5 hover:text-foreground transition-colors cursor-default">
              Help
            </MenubarTrigger>
            <MenubarContent className="min-w-56 bg-[#1e1f24] border-[#3c3f46] text-xs">
              <MenubarItem className="text-xs gap-2" onClick={() => {
                window.open('https://code.visualstudio.com/shortcuts/keyboard-shortcuts-linux.pdf', '_blank');
              }}>
                Keyboard Shortcuts Reference
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

        </Menubar>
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
