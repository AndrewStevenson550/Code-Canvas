import { Router, type IRouter } from "express";
import { WebSocketServer, type WebSocket } from "ws";
import { spawn } from "child_process";
import { v4 as uuidv4 } from "uuid";
import { logger } from "../lib/logger.js";

const router: IRouter = Router();

const WORKSPACE_ROOT = process.env.IDE_WORKSPACE || "/home/runner/workspace/ide-workspace";

interface Session {
  id: string;
  proc: ReturnType<typeof spawn>;
  cwd: string;
  shell: string;
}

const sessions = new Map<string, Session>();

let wss: WebSocketServer | null = null;

export function initWebSocketServer(server: import("http").Server) {
  wss = new WebSocketServer({ server, path: "/api/terminal/ws" });

  wss.on("connection", (ws: WebSocket, req) => {
    const url = new URL(req.url || "", `http://localhost`);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      ws.close(1008, "sessionId required");
      return;
    }

    let session = sessions.get(sessionId);
    if (!session) {
      const shell = process.env.SHELL || "/bin/bash";
      const proc = spawn(shell, ["--login", "-i"], {
        cwd: WORKSPACE_ROOT,
        env: {
          ...process.env,
          TERM: "xterm-256color",
          COLORTERM: "truecolor",
          HOME: process.env.HOME || "/home/runner",
          PATH: process.env.PATH || "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
          LANG: "en_US.UTF-8",
        },
        stdio: ["pipe", "pipe", "pipe"],
      });

      session = { id: sessionId, proc, cwd: WORKSPACE_ROOT, shell };
      sessions.set(sessionId, session);

      proc.on("exit", () => {
        sessions.delete(sessionId);
      });
    }

    const sess = session;

    const onStdout = (data: Buffer) => {
      if (ws.readyState === (ws as any).OPEN) {
        ws.send(JSON.stringify({ type: "output", data: data.toString() }));
      }
    };

    const onStderr = (data: Buffer) => {
      if (ws.readyState === (ws as any).OPEN) {
        ws.send(JSON.stringify({ type: "output", data: data.toString() }));
      }
    };

    sess.proc.stdout?.on("data", onStdout);
    sess.proc.stderr?.on("data", onStderr);

    ws.on("message", (msg: Buffer) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.type === "input") {
          sess.proc.stdin?.write(parsed.data);
        }
        // resize is not supported with child_process but we accept it gracefully
      } catch {
        sess.proc.stdin?.write(msg.toString());
      }
    });

    ws.on("close", () => {
      sess.proc.stdout?.off("data", onStdout);
      sess.proc.stderr?.off("data", onStderr);
    });

    ws.send(JSON.stringify({ type: "connected", sessionId }));
    
    // Send a prompt
    setTimeout(() => {
      if (ws.readyState === (ws as any).OPEN) {
        ws.send(JSON.stringify({ type: "output", data: "\r\n" }));
      }
    }, 200);
  });

  logger.info("WebSocket terminal server initialized");
}

router.post("/create", async (req, res) => {
  const { cwd, shell: shellReq } = req.body;
  const sessionId = uuidv4();
  const shell = shellReq || process.env.SHELL || "/bin/bash";
  const workDir = cwd || WORKSPACE_ROOT;

  res.json({ sessionId, cwd: workDir, shell });
});

router.post("/execute", async (req, res) => {
  const { sessionId, command, timeout: timeoutMs = 10000 } = req.body;
  if (!sessionId || !command) {
    return res.status(400).json({ error: "sessionId and command required" });
  }

  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  let output = "";
  
  const onData = (data: Buffer) => {
    output += data.toString();
  };

  session.proc.stdout?.on("data", onData);
  session.proc.stdin?.write(command + "\n");

  await new Promise<void>((resolve) => setTimeout(resolve, Math.min(timeoutMs, 3000)));
  session.proc.stdout?.off("data", onData);

  res.json({ stdout: output, stderr: "", exitCode: 0, sessionId });
});

router.get("/sessions", async (_req, res) => {
  const sessionList = Array.from(sessions.values()).map((s) => ({
    sessionId: s.id,
    cwd: s.cwd,
    shell: s.shell,
  }));
  res.json({ sessions: sessionList });
});

router.delete("/kill", async (req, res) => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) return res.status(400).json({ error: "sessionId required" });

  const session = sessions.get(sessionId);
  if (session) {
    session.proc.kill();
    sessions.delete(sessionId);
  }

  res.json({ success: true });
});

export default router;
