import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop() || '' : '';
}

export function getLanguageFromExtension(ext: string): string {
  const map: Record<string, string> = {
    // Web
    'js': 'javascript',
    'mjs': 'javascript',
    'cjs': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'html': 'html',
    'htm': 'html',
    'css': 'css',
    'scss': 'scss',
    'less': 'less',
    // Data / Config
    'json': 'json',
    'jsonc': 'json',
    'xml': 'xml',
    'yaml': 'yaml',
    'yml': 'yaml',
    'toml': 'ini',
    'ini': 'ini',
    'env': 'ini',
    'md': 'markdown',
    'mdx': 'markdown',
    // Systems
    'c': 'c',
    'h': 'c',
    'cpp': 'cpp',
    'cc': 'cpp',
    'cxx': 'cpp',
    'hpp': 'cpp',
    'rs': 'rust',
    'go': 'go',
    'zig': 'zig',
    // JVM
    'java': 'java',
    'kt': 'kotlin',
    'kts': 'kotlin',
    'scala': 'scala',
    'sc': 'scala',
    'groovy': 'groovy',
    // .NET
    'cs': 'csharp',
    'vb': 'vb',
    'fs': 'fsharp',
    // Scripting
    'py': 'python',
    'pyw': 'python',
    'rb': 'ruby',
    'php': 'php',
    'php3': 'php',
    'php4': 'php',
    'pl': 'perl',
    'pm': 'perl',
    'lua': 'lua',
    'r': 'r',
    'R': 'r',
    'jl': 'julia',
    'm': 'objective-c',
    // Mobile
    'swift': 'swift',
    'dart': 'dart',
    // Data Science
    'sql': 'sql',
    // Shell
    'sh': 'shell',
    'bash': 'shell',
    'zsh': 'shell',
    'fish': 'shell',
    'ps1': 'powershell',
    // Infrastructure
    'tf': 'hcl',
    'hcl': 'hcl',
    'dockerfile': 'dockerfile',
    'graphql': 'graphql',
    'gql': 'graphql',
    'proto': 'proto',
  };
  return map[ext] || 'plaintext';
}

export function getLanguageLabel(ext: string): string {
  const labels: Record<string, string> = {
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'python': 'Python',
    'java': 'Java',
    'cpp': 'C++',
    'c': 'C',
    'csharp': 'C#',
    'rust': 'Rust',
    'go': 'Go',
    'kotlin': 'Kotlin',
    'swift': 'Swift',
    'sql': 'SQL',
    'ruby': 'Ruby',
    'r': 'R',
    'dart': 'Dart',
    'scala': 'Scala',
    'perl': 'Perl',
    'zig': 'Zig',
    'php': 'PHP',
    'shell': 'Shell',
    'html': 'HTML',
    'css': 'CSS',
    'json': 'JSON',
    'markdown': 'Markdown',
    'plaintext': 'Plain Text',
  };
  return labels[getLanguageFromExtension(ext)] || getLanguageFromExtension(ext);
}
