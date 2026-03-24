import { useRef, useEffect } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { useReadFile, useWriteFile } from '@workspace/api-client-react';
import { useIdeStore } from '@/store/ide-store';
import { getLanguageFromExtension, getFileExtension } from '@/lib/utils';
import { registerCompletionProviders } from '@/lib/language-completions';
import { Loader2 } from 'lucide-react';

let completionsRegistered = false;

export function MonacoEditor({ path, isActive = true }: { path: string; isActive?: boolean }) {
  const { data, isLoading } = useReadFile({ path }, { query: { enabled: !!path } });
  const write = useWriteFile();
  const setTabDirty = useIdeStore(s => s.setTabDirty);
  const monaco = useMonaco();
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (!monaco) return;

    monaco.editor.defineTheme('ide-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#17181c',
        'editor.lineHighlightBackground': '#ffffff0a',
        'editorLineNumber.foreground': '#555866',
        'editorLineNumber.activeForeground': '#c0c4cc',
        'editorIndentGuide.background1': '#2d313a',
        'editorSuggestWidget.background': '#1b1c21',
        'editorSuggestWidget.border': '#2d313a',
        'editorSuggestWidget.selectedBackground': '#264f78',
        'editorHoverWidget.background': '#1b1c21',
        'editorHoverWidget.border': '#2d313a',
      }
    });
    monaco.editor.setTheme('ide-dark');

    if (!completionsRegistered) {
      completionsRegistered = true;
      registerCompletionProviders(monaco as any);
    }
  }, [monaco]);

  // Re-layout when tab becomes active (visibility was hidden, now visible)
  useEffect(() => {
    if (isActive && editorRef.current) {
      setTimeout(() => editorRef.current?.layout(), 0);
    }
  }, [isActive]);

  const handleMount = (editor: any, monacoInstance: any) => {
    editorRef.current = editor;

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      const content = editor.getValue();
      write.mutate({ data: { path, content } }, {
        onSuccess: () => setTabDirty(path, false),
      });
    });

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyD, () => {
      editor.trigger('keyboard', 'editor.action.duplicateSelection', null);
    });

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.Slash, () => {
      editor.trigger('keyboard', 'editor.action.commentLine', null);
    });

    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyMod.Shift | monacoInstance.KeyCode.KeyF, () => {
      editor.trigger('keyboard', 'editor.action.formatDocument', null);
    });

    setTimeout(() => {
      try { editor.trigger('', 'editor.action.triggerSuggest', {}); } catch { }
    }, 200);
  };

  const handleChange = (val: string | undefined) => {
    if (data && val !== data.content) {
      setTabDirty(path, true);
    } else {
      setTabDirty(path, false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  const ext = getFileExtension(path);
  const language = getLanguageFromExtension(ext);

  return (
    <div className="w-full h-full bg-background relative">
      <Editor
        height="100%"
        path={path}
        language={language}
        value={data?.content ?? ''}
        theme="ide-dark"
        onChange={handleChange}
        onMount={handleMount}
        options={{
          minimap: { enabled: true },
          fontSize: 13,
          fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Menlo, monospace",
          fontLigatures: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          scrollBeyondLastLine: false,
          formatOnPaste: true,
          formatOnType: true,
          wordWrap: 'off',
          tabSize: 2,
          insertSpaces: true,
          autoIndent: 'full',
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true, indentation: true },
          renderWhitespace: 'selection',
          suggest: {
            showKeywords: true,
            showSnippets: true,
            showFunctions: true,
            showClasses: true,
            showVariables: true,
            showMethods: true,
            showProperties: true,
            preview: true,
            insertMode: 'replace',
          },
          quickSuggestions: {
            other: true,
            comments: false,
            strings: true,
          },
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: 'smart',
          snippetSuggestions: 'top',
          wordBasedSuggestions: 'matchingDocuments',
          parameterHints: { enabled: true },
          inlayHints: { enabled: 'on' },
          hover: { enabled: true, delay: 300 },
          lightbulb: { enabled: 'on' as any },
          codeLens: false,
          folding: true,
          foldingHighlight: true,
          showFoldingControls: 'mouseover',
          contextmenu: true,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
          },
          overviewRulerLanes: 3,
          glyphMargin: true,
          lineNumbersMinChars: 4,
          renderLineHighlight: 'line',
        }}
      />
    </div>
  );
}
