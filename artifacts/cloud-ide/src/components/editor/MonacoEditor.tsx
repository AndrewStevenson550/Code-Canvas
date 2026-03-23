import { useRef, useEffect } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { useReadFile, useWriteFile } from '@workspace/api-client-react';
import { useIdeStore } from '@/store/ide-store';
import { getLanguageFromExtension, getFileExtension } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export function MonacoEditor({ path }: { path: string }) {
  const { data, isLoading } = useReadFile({ path }, { query: { enabled: !!path } });
  const write = useWriteFile();
  const setTabDirty = useIdeStore(s => s.setTabDirty);
  const monaco = useMonaco();
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (monaco) {
      monaco.editor.defineTheme('ide-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [],
        colors: {
          'editor.background': '#17181c',
          'editor.lineHighlightBackground': '#ffffff0a',
          'editorLineNumber.foreground': '#555866',
          'editorIndentGuide.background': '#2d313a',
          'editorSuggestWidget.background': '#1b1c21',
          'editorSuggestWidget.border': '#2d313a',
        }
      });
      monaco.editor.setTheme('ide-dark');
    }
  }, [monaco]);

  const handleMount = (editor: any, monacoInstance: any) => {
    editorRef.current = editor;
    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      const content = editor.getValue();
      write.mutate({ data: { path, content } }, {
        onSuccess: () => setTabDirty(path, false)
      });
    });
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

  const language = getLanguageFromExtension(getFileExtension(path));

  return (
    <div className="w-full h-full bg-background relative">
      <Editor
        height="100%"
        path={path}
        defaultLanguage={language}
        defaultValue={data?.content || ''}
        theme="ide-dark"
        onChange={handleChange}
        onMount={handleMount}
        options={{
          minimap: { enabled: true },
          fontSize: 13,
          fontFamily: "'JetBrains Mono', monospace",
          fontLigatures: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          scrollBeyondLastLine: false,
          formatOnPaste: true,
        }}
      />
    </div>
  );
}
