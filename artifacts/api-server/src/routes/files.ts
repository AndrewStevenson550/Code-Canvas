import { Router, type IRouter } from "express";
import fs from "fs/promises";
import path from "path";

const router: IRouter = Router();

const WORKSPACE_ROOT = process.env.IDE_WORKSPACE || "/home/runner/workspace/ide-workspace";

async function ensureWorkspace() {
  await fs.mkdir(WORKSPACE_ROOT, { recursive: true });
}

function resolveSafePath(filePath: string): string {
  const resolved = path.resolve(WORKSPACE_ROOT, filePath.replace(/^\//, ""));
  if (!resolved.startsWith(WORKSPACE_ROOT)) {
    throw new Error("Access denied: path traversal detected");
  }
  return resolved;
}

function detectLanguage(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase().slice(1);
  const langMap: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
    py: "python", rb: "ruby", go: "go", rs: "rust", java: "java",
    cs: "csharp", cpp: "cpp", c: "c", h: "c", hpp: "cpp",
    html: "html", htm: "html", css: "css", scss: "scss", sass: "sass",
    json: "json", yaml: "yaml", yml: "yaml", toml: "toml",
    md: "markdown", mdx: "markdown", txt: "plaintext",
    sh: "shell", bash: "shell", zsh: "shell",
    sql: "sql", graphql: "graphql", xml: "xml",
    php: "php", swift: "swift", kt: "kotlin", kts: "kotlin",
    r: "r", m: "objective-c", mm: "objective-c",
    lua: "lua", pl: "perl", pm: "perl", ex: "elixir", exs: "elixir",
    erl: "erlang", hrl: "erlang", hs: "haskell", elm: "elm",
    fs: "fsharp", fsx: "fsharp", ml: "ocaml", mli: "ocaml",
    clj: "clojure", cljs: "clojure", dart: "dart", jl: "julia",
    vue: "vue", svelte: "html", tf: "terraform", hcl: "terraform",
    dockerfile: "dockerfile", makefile: "makefile", env: "plaintext",
  };
  const basename = path.basename(filePath).toLowerCase();
  if (basename === "dockerfile") return "dockerfile";
  if (basename === "makefile") return "makefile";
  return langMap[ext] || "plaintext";
}

async function buildTree(dirPath: string, relativeTo: string): Promise<object[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const nodes = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".git") && entry.name !== ".gitignore") continue;
    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(relativeTo, fullPath);
    if (entry.isDirectory()) {
      const children = await buildTree(fullPath, relativeTo);
      nodes.push({ name: entry.name, path: relPath, type: "directory", children });
    } else {
      nodes.push({ name: entry.name, path: relPath, type: "file" });
    }
  }
  return nodes.sort((a: any, b: any) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

router.get("/tree", async (req, res) => {
  await ensureWorkspace();
  const reqPath = (req.query.path as string) || "";
  const dirPath = reqPath ? resolveSafePath(reqPath) : WORKSPACE_ROOT;
  const tree = await buildTree(dirPath, WORKSPACE_ROOT);
  res.json({ tree, rootPath: WORKSPACE_ROOT });
});

router.get("/read", async (req, res) => {
  const filePath = req.query.path as string;
  if (!filePath) return res.status(400).json({ error: "path required" });
  const absPath = resolveSafePath(filePath);
  const content = await fs.readFile(absPath, "utf-8");
  res.json({ content, path: filePath, language: detectLanguage(filePath) });
});

router.post("/write", async (req, res) => {
  const { path: filePath, content } = req.body;
  if (!filePath) return res.status(400).json({ error: "path required" });
  const absPath = resolveSafePath(filePath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, content, "utf-8");
  res.json({ success: true, message: "File saved" });
});

router.delete("/delete", async (req, res) => {
  const filePath = req.query.path as string;
  if (!filePath) return res.status(400).json({ error: "path required" });
  const absPath = resolveSafePath(filePath);
  const stat = await fs.stat(absPath);
  if (stat.isDirectory()) {
    await fs.rm(absPath, { recursive: true, force: true });
  } else {
    await fs.unlink(absPath);
  }
  res.json({ success: true, message: "Deleted" });
});

router.post("/mkdir", async (req, res) => {
  const { path: dirPath } = req.body;
  if (!dirPath) return res.status(400).json({ error: "path required" });
  const absPath = resolveSafePath(dirPath);
  await fs.mkdir(absPath, { recursive: true });
  res.json({ success: true, message: "Directory created" });
});

router.post("/rename", async (req, res) => {
  const { oldPath, newPath } = req.body;
  if (!oldPath || !newPath) return res.status(400).json({ error: "oldPath and newPath required" });
  const absOld = resolveSafePath(oldPath);
  const absNew = resolveSafePath(newPath);
  await fs.rename(absOld, absNew);
  res.json({ success: true, message: "Renamed" });
});

export default router;
