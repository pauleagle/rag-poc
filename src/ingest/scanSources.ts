import fs from "fs";
import path from "path";
import { SourceConfigFile } from "../types/ragTypes";

export function scanSources(config: SourceConfigFile): string[] {
  const files: string[] = [];

  for (const source of config.sources) {
    if (!source.enabled) continue;

    const absoluteSourcePath = path.resolve(process.cwd(), source.path);

    if (!fs.existsSync(absoluteSourcePath)) {
      console.warn(`[scan] source not found: ${absoluteSourcePath}`);
      continue;
    }

    scanDirRecursive(
      absoluteSourcePath,
      config.includeExtensions,
      config.excludeDirs,
      files
    );
  }

  return files;
}

function scanDirRecursive(
  currentDir: string,
  includeExtensions: string[],
  excludeDirs: string[],
  output: string[]
): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);

    if (entry.isDirectory()) {
      if (excludeDirs.includes(entry.name)) continue;
      scanDirRecursive(fullPath, includeExtensions, excludeDirs, output);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (includeExtensions.includes(ext)) {
      output.push(fullPath);
    }
  }
}