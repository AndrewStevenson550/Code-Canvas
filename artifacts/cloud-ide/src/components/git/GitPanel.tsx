import { useState } from 'react';
import { useGitStatus, useGitCommit, useGitPush, useGitPull, getGitStatusQueryKey } from '@workspace/api-client-react';
import { GitBranch, Check, ArrowUpCircle, ArrowDownCircle, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useQueryClient } from '@tanstack/react-query';

export function GitPanel() {
  const { data: status, isLoading } = useGitStatus();
  const commit = useGitCommit();
  const push = useGitPush();
  const pull = useGitPull();
  const queryClient = useQueryClient();
  
  const [message, setMessage] = useState('');

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGitStatusQueryKey() });

  const handleCommit = async () => {
    if (!message) return;
    await commit.mutateAsync({ data: { message } });
    setMessage('');
    invalidate();
  };

  if (isLoading) return <div className="p-4 text-sm text-muted-foreground animate-pulse font-mono">Loading Git Status...</div>;
  if (!status?.isRepo) return <div className="p-4 text-sm text-muted-foreground font-mono">Not a git repository.</div>;

  return (
    <div className="w-full h-full flex flex-col bg-sidebar/50">
      <div className="h-9 flex items-center justify-between px-4 shrink-0">
        <span className="font-semibold text-xs tracking-wider text-muted-foreground uppercase">SOURCE CONTROL</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => pull.mutateAsync({ data: {} }).then(invalidate)} disabled={pull.isPending}>
            <ArrowDownCircle className="h-4 w-4 text-primary" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => push.mutateAsync({ data: {} }).then(invalidate)} disabled={push.isPending}>
            <ArrowUpCircle className="h-4 w-4 text-primary" />
          </Button>
        </div>
      </div>
      
      <div className="p-4 flex flex-col gap-4 overflow-y-auto">
        <div className="space-y-2">
          <Textarea 
            placeholder="Message (Ctrl+Enter to commit)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[80px] bg-background border-border text-xs font-mono resize-none focus-visible:ring-1 focus-visible:ring-primary"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                handleCommit();
              }
            }}
          />
          <Button 
            className="w-full h-8 text-xs font-medium" 
            onClick={handleCommit}
            disabled={!message || commit.isPending || (!status.staged?.length && !status.unstaged?.length)}
          >
            {commit.isPending ? 'Committing...' : 'Commit'}
          </Button>
        </div>

        {status.staged && status.staged.length > 0 && (
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase flex items-center justify-between">
              Staged Changes <span className="bg-primary/20 text-primary px-1.5 py-0.5 rounded-full text-[10px]">{status.staged.length}</span>
            </h3>
            <div className="space-y-0.5">
              {status.staged.map(file => (
                <div key={file} className="flex items-center justify-between px-2 py-1 text-xs font-mono hover:bg-white/5 rounded group">
                  <span className="truncate text-foreground">{file}</span>
                  <Minus className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-pointer" />
                </div>
              ))}
            </div>
          </div>
        )}

        {status.unstaged && status.unstaged.length > 0 && (
          <div className="space-y-1 mt-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase flex items-center justify-between">
              Changes <span className="bg-white/10 text-muted-foreground px-1.5 py-0.5 rounded-full text-[10px]">{status.unstaged.length}</span>
            </h3>
            <div className="space-y-0.5">
              {status.unstaged.map(file => (
                <div key={file} className="flex items-center justify-between px-2 py-1 text-xs font-mono hover:bg-white/5 rounded group">
                  <span className="truncate text-foreground/80">{file}</span>
                  <Plus className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-pointer" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
