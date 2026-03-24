import { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, FileIcon, Folder, FilePlus, FolderPlus, Trash, Edit2 } from 'lucide-react';
import { useGetFileTree, useCreateDirectory, useWriteFile, useDeleteFile, useRenameFile } from '@workspace/api-client-react';
import { useIdeStore } from '@/store/ide-store';
import { cn } from '@/lib/utils';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
import { getGetFileTreeQueryKey } from '@workspace/api-client-react';
import type { FileNode } from '@workspace/api-client-react';

interface DialogState {
  isOpen: boolean;
  type: 'new-file' | 'new-folder' | 'rename' | 'delete' | null;
  targetPath: string;
  newName: string;
}

export function FileTree() {
  const { data, isLoading, error } = useGetFileTree();
  const queryClient = useQueryClient();
  const { openFile, activeTabPath, newFileDialogOpen, setNewFileDialogOpen } = useIdeStore();
  
  const [dialog, setDialog] = useState<DialogState>({ isOpen: false, type: null, targetPath: '', newName: '' });

  // Open new-file dialog when triggered from the menu bar
  useEffect(() => {
    if (newFileDialogOpen) {
      setDialog({ isOpen: true, type: 'new-file', targetPath: '', newName: '' });
      setNewFileDialogOpen(false);
    }
  }, [newFileDialogOpen, setNewFileDialogOpen]);

  const createDir = useCreateDirectory();
  const writeFile = useWriteFile();
  const deleteFile = useDeleteFile();
  const renameFile = useRenameFile();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetFileTreeQueryKey() });

  const handleAction = async () => {
    try {
      if (dialog.type === 'new-file') {
        const filePath = dialog.targetPath ? `${dialog.targetPath}/${dialog.newName}` : dialog.newName;
        await writeFile.mutateAsync({ data: { path: filePath, content: '' } });
        invalidate();
        // Auto-open the new file in a tab
        openFile(filePath, dialog.newName);
      } else if (dialog.type === 'new-folder') {
        const dirPath = dialog.targetPath ? `${dialog.targetPath}/${dialog.newName}` : dialog.newName;
        await createDir.mutateAsync({ data: { path: dirPath } });
        invalidate();
      } else if (dialog.type === 'rename') {
        const newPath = dialog.targetPath.substring(0, dialog.targetPath.lastIndexOf('/') + 1) + dialog.newName;
        await renameFile.mutateAsync({ data: { oldPath: dialog.targetPath, newPath } });
        invalidate();
      } else if (dialog.type === 'delete') {
        await deleteFile.mutateAsync({ params: { path: dialog.targetPath } });
        invalidate();
      }
      setDialog({ isOpen: false, type: null, targetPath: '', newName: '' });
    } catch (e) {
      console.error("Action failed:", e);
    }
  };

  const openDialog = (type: DialogState['type'], path: string) => {
    let defaultName = '';
    if (type === 'rename') {
      defaultName = path.split('/').pop() || '';
    }
    setDialog({ isOpen: true, type, targetPath: path, newName: defaultName });
  };

  if (isLoading) return <div className="p-4 text-sm text-muted-foreground font-mono animate-pulse">Loading...</div>;
  if (error) return <div className="p-4 text-sm text-destructive font-mono">Failed to load tree</div>;

  return (
    <div className="w-full h-full flex flex-col bg-sidebar/50">
      <div className="h-9 flex items-center justify-between px-3 shrink-0 group">
        <span className="font-semibold text-xs tracking-wider text-muted-foreground uppercase">EXPLORER</span>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => openDialog('new-file', '')}
            title="New File"
            className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
          >
            <FilePlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openDialog('new-folder', '')}
            title="New Folder"
            className="p-1 rounded hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <ContextMenu>
          <ContextMenuTrigger className="min-h-full block">
             {data?.tree.map((node) => (
               <TreeNode 
                 key={node.path} 
                 node={node} 
                 level={0} 
                 onOpen={openFile} 
                 activePath={activeTabPath}
                 onContextMenuAction={openDialog}
               />
             ))}
             {(!data?.tree || data.tree.length === 0) && (
               <div className="p-4 text-xs text-muted-foreground">Workspace is empty</div>
             )}
          </ContextMenuTrigger>
          <ContextMenuContent className="w-48 bg-card border-border">
            <ContextMenuItem onClick={() => openDialog('new-file', '')}><FilePlus className="w-4 h-4 mr-2"/> New File</ContextMenuItem>
            <ContextMenuItem onClick={() => openDialog('new-folder', '')}><FolderPlus className="w-4 h-4 mr-2"/> New Folder</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>

      <Dialog open={dialog.isOpen} onOpenChange={(open) => !open && setDialog({ ...dialog, isOpen: false })}>
        <DialogContent className="bg-card border-border text-foreground">
          <DialogHeader>
            <DialogTitle>
              {dialog.type === 'new-file' && 'Create New File'}
              {dialog.type === 'new-folder' && 'Create New Folder'}
              {dialog.type === 'rename' && 'Rename'}
              {dialog.type === 'delete' && 'Delete Item'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {dialog.type === 'delete' ? (
              <p className="text-sm">Are you sure you want to delete <span className="font-mono text-primary">{dialog.targetPath}</span>? This action cannot be undone.</p>
            ) : (
              <Input 
                value={dialog.newName} 
                onChange={(e) => setDialog({ ...dialog, newName: e.target.value })}
                placeholder="Name"
                className="font-mono bg-background border-border"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleAction()}
              />
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialog({ ...dialog, isOpen: false })}>Cancel</Button>
            <Button variant={dialog.type === 'delete' ? 'destructive' : 'default'} onClick={handleAction}>
              {dialog.type === 'delete' ? 'Delete' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TreeNode({ 
  node, 
  level, 
  onOpen, 
  activePath,
  onContextMenuAction 
}: { 
  node: FileNode; 
  level: number; 
  onOpen: (path: string, name: string, preview?: boolean) => void;
  activePath: string | null;
  onContextMenuAction: (type: 'new-file' | 'new-folder' | 'rename' | 'delete', path: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isDir = node.type === 'directory';
  const isSelected = activePath === node.path;

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <div 
          className={cn(
            "flex items-center py-1 px-2 text-[13px] cursor-pointer font-mono transition-colors hover:bg-white/5",
            isSelected && "bg-primary/20 text-primary border-l-2 border-primary"
          )}
          style={{ paddingLeft: `${level * 12 + 8}px` }}
          onClick={() => {
            if (isDir) setIsOpen(!isOpen);
            else onOpen(node.path, node.name, true); // single-click = preview
          }}
          onDoubleClick={() => {
            if (!isDir) onOpen(node.path, node.name, false); // double-click = permanent
          }}
        >
          {isDir ? (
            isOpen ? <ChevronDown className="w-4 h-4 mr-1 text-muted-foreground shrink-0" /> : <ChevronRight className="w-4 h-4 mr-1 text-muted-foreground shrink-0" />
          ) : (
            <span className="w-4 h-4 mr-1 shrink-0" />
          )}
          {isDir ? (
            <Folder className="w-4 h-4 mr-2 text-primary shrink-0" />
          ) : (
            <FileIcon className="w-4 h-4 mr-2 text-muted-foreground shrink-0" />
          )}
          <span className="truncate">{node.name}</span>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48 bg-card border-border">
        {isDir && (
          <>
            <ContextMenuItem onClick={() => onContextMenuAction('new-file', node.path)}><FilePlus className="w-4 h-4 mr-2"/> New File</ContextMenuItem>
            <ContextMenuItem onClick={() => onContextMenuAction('new-folder', node.path)}><FolderPlus className="w-4 h-4 mr-2"/> New Folder</ContextMenuItem>
            <ContextMenuSeparator className="bg-border"/>
          </>
        )}
        <ContextMenuItem onClick={() => onContextMenuAction('rename', node.path)}><Edit2 className="w-4 h-4 mr-2"/> Rename</ContextMenuItem>
        <ContextMenuItem onClick={() => onContextMenuAction('delete', node.path)} className="text-destructive focus:text-destructive"><Trash className="w-4 h-4 mr-2"/> Delete</ContextMenuItem>
      </ContextMenuContent>

      {isDir && isOpen && node.children && (
        <div>
          {node.children.map(child => (
            <TreeNode 
              key={child.path} 
              node={child} 
              level={level + 1} 
              onOpen={onOpen} 
              activePath={activePath} 
              onContextMenuAction={onContextMenuAction} 
            />
          ))}
        </div>
      )}
    </ContextMenu>
  );
}
