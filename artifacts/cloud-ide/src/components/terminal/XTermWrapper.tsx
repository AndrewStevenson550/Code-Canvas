import { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

export function XTermWrapper({ sessionId }: { sessionId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new Terminal({
      theme: {
        background: '#1a1b1e',
        foreground: '#d4d4d4',
        cursor: '#007acc',
        cursorAccent: '#1a1b1e',
        selectionBackground: '#264f78',
        black: '#000000',
        brightBlack: '#666666',
        red: '#cd3131',
        brightRed: '#f14c4c',
        green: '#0dbc79',
        brightGreen: '#23d18b',
        yellow: '#e5e510',
        brightYellow: '#f5f543',
        blue: '#2472c8',
        brightBlue: '#3b8eea',
        magenta: '#bc3fbc',
        brightMagenta: '#d670d6',
        cyan: '#11a8cd',
        brightCyan: '#29b8db',
        white: '#e5e5e5',
        brightWhite: '#e5e5e5',
      },
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, monospace",
      fontSize: 13,
      lineHeight: 1.3,
      cursorBlink: true,
      cursorStyle: 'block',
      scrollback: 10000,
      allowProposedApi: true,
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    termRef.current = term;
    fitAddonRef.current = fitAddon;

    // Fit after a short delay so the DOM is fully laid out
    const fitTimeout = setTimeout(() => {
      fitAddon.fit();
    }, 60);

    // WebSocket connection
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/api/terminal/ws?sessionId=${sessionId}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
    };

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data as string);
        if (msg.type === 'output' && typeof msg.data === 'string') {
          term.write(msg.data);
        } else if (msg.type === 'connected') {
          // connected
        }
      } catch {
        term.write(e.data as string);
      }
    };

    ws.onerror = () => {
      term.writeln('\r\n\x1b[31m[WebSocket error — reconnect by opening a new terminal]\x1b[0m');
    };

    ws.onclose = () => {
      term.writeln('\r\n\x1b[33m[Connection closed]\x1b[0m');
    };

    // Forward user input to server
    term.onData((data) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'input', data }));
      }
    });

    // Listen for programmatic run commands from the Play button
    const handleRunCommand = (e: Event) => {
      const cmd = (e as CustomEvent<string>).detail;
      if (ws.readyState === WebSocket.OPEN && cmd) {
        ws.send(JSON.stringify({ type: 'input', data: cmd + '\n' }));
      }
    };
    window.addEventListener('ide:run', handleRunCommand);

    // Resize terminal when container resizes
    const observer = new ResizeObserver(() => {
      if (fitAddonRef.current) {
        try {
          fitAddonRef.current.fit();
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
          }
        } catch {
          // ignore fit errors during unmount
        }
      }
    });
    observer.observe(containerRef.current);

    return () => {
      clearTimeout(fitTimeout);
      observer.disconnect();
      window.removeEventListener('ide:run', handleRunCommand);
      ws.close();
      term.dispose();
      termRef.current = null;
      fitAddonRef.current = null;
      wsRef.current = null;
    };
  }, [sessionId]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{ padding: '6px 8px', boxSizing: 'border-box', overflow: 'hidden' }}
    />
  );
}
