import { Router, type IRouter } from "express";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";

const router: IRouter = Router();
const execAsync = promisify(exec);

const WORKSPACE_ROOT = process.env.IDE_WORKSPACE || "/home/runner/workspace/ide-workspace";

function getWorkDir(reqPath?: string): string {
  if (!reqPath) return WORKSPACE_ROOT;
  const resolved = path.resolve(WORKSPACE_ROOT, reqPath.replace(/^\//, ""));
  if (!resolved.startsWith(WORKSPACE_ROOT)) return WORKSPACE_ROOT;
  return resolved;
}

async function runGit(args: string, cwd: string, env?: Record<string, string>): Promise<{ stdout: string; stderr: string }> {
  const envVars = { ...process.env, ...env, GIT_TERMINAL_PROMPT: "0" };
  try {
    const result = await execAsync(`git ${args}`, { cwd, env: envVars, timeout: 30000 });
    return result;
  } catch (err: any) {
    return { stdout: err.stdout || "", stderr: err.stderr || err.message };
  }
}

router.get("/status", async (req, res) => {
  const cwd = getWorkDir(req.query.path as string);
  const { stdout: branch } = await runGit("rev-parse --abbrev-ref HEAD 2>/dev/null || echo ''", cwd);
  const { stdout: statusOut } = await runGit("status --porcelain", cwd);

  const staged: string[] = [];
  const unstaged: string[] = [];
  const untracked: string[] = [];

  if (statusOut) {
    for (const line of statusOut.split("\n").filter(Boolean)) {
      const x = line[0];
      const y = line[1];
      const file = line.slice(3).trim();
      if (x !== " " && x !== "?") staged.push(file);
      if (y !== " " && y !== "?") unstaged.push(file);
      if (x === "?" && y === "?") untracked.push(file);
    }
  }

  const isRepo = branch.trim() !== "" || statusOut !== undefined;
  res.json({ branch: branch.trim(), staged, unstaged, untracked, isRepo });
});

router.post("/clone", async (req, res) => {
  const { url, directory, token } = req.body;
  if (!url) return res.status(400).json({ success: false, error: "url required" });

  let cloneUrl = url;
  if (token && url.startsWith("https://github.com")) {
    cloneUrl = url.replace("https://", `https://${token}@`);
  }

  const targetDir = directory
    ? path.resolve(WORKSPACE_ROOT, directory.replace(/^\//, ""))
    : WORKSPACE_ROOT;

  const { stdout, stderr } = await runGit(`clone "${cloneUrl}" "${targetDir}"`, WORKSPACE_ROOT);
  const success = !stderr.includes("fatal:") && !stderr.includes("error:");
  res.json({ success, output: stdout + stderr });
});

router.post("/commit", async (req, res) => {
  const { message, path: reqPath, authorName, authorEmail } = req.body;
  if (!message) return res.status(400).json({ success: false, error: "message required" });

  const cwd = getWorkDir(reqPath);
  const env: Record<string, string> = {};
  if (authorName) env.GIT_AUTHOR_NAME = authorName;
  if (authorEmail) env.GIT_AUTHOR_EMAIL = authorEmail;
  if (authorName) env.GIT_COMMITTER_NAME = authorName;
  if (authorEmail) env.GIT_COMMITTER_EMAIL = authorEmail;

  await runGit("add -A", cwd, env);
  const { stdout, stderr } = await runGit(`commit -m "${message.replace(/"/g, '\\"')}"`, cwd, env);
  const success = !stderr.includes("error:") && !stderr.includes("fatal:");
  res.json({ success, output: stdout + stderr });
});

router.post("/push", async (req, res) => {
  const { path: reqPath, token, remote = "origin", branch } = req.body;
  const cwd = getWorkDir(reqPath);
  const env: Record<string, string> = {};
  if (token) env.GIT_ASKPASS = "echo";

  const branchArg = branch ? ` ${branch}` : "";
  const { stdout, stderr } = await runGit(
    token
      ? `push ${remote}${branchArg}`
      : `push ${remote}${branchArg}`,
    cwd,
    env
  );
  const success = !stderr.includes("error:") && !stderr.includes("fatal:");
  res.json({ success, output: stdout + stderr });
});

router.post("/pull", async (req, res) => {
  const { path: reqPath, remote = "origin", branch } = req.body;
  const cwd = getWorkDir(reqPath);

  const branchArg = branch ? ` ${remote} ${branch}` : "";
  const { stdout, stderr } = await runGit(`pull${branchArg}`, cwd);
  const success = !stderr.includes("error:") && !stderr.includes("fatal:");
  res.json({ success, output: stdout + stderr });
});

router.get("/log", async (req, res) => {
  const cwd = getWorkDir(req.query.path as string);
  const limit = parseInt(req.query.limit as string) || 20;
  const { stdout } = await runGit(
    `log --pretty=format:"%H|%s|%an|%ai" -${limit}`,
    cwd
  );

  const commits = stdout
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [hash, message, author, date] = line.split("|");
      return { hash, message, author, date };
    });

  res.json({ commits });
});

router.get("/branches", async (req, res) => {
  const cwd = getWorkDir(req.query.path as string);
  const { stdout: branchOut } = await runGit("branch", cwd);
  const { stdout: current } = await runGit("rev-parse --abbrev-ref HEAD 2>/dev/null || echo ''", cwd);

  const branches = branchOut
    .split("\n")
    .filter(Boolean)
    .map((b) => b.replace(/^\*\s*/, "").trim());

  res.json({ branches, current: current.trim() });
});

export default router;
