import fg from "fast-glob";
import fs from "fs/promises";

// Add this interface
export interface SourceFile {
  path: string;
  content: string;
}

export async function discoverSourceFiles(
  repoPath: string
): Promise<SourceFile[]> {
  const patterns = [
    "**/*.ts",
    "**/*.tsx",
    "**/*.js",
    "**/*.jsx",
  ];

  const ignore = [
    "**/node_modules/**",
    "**/build/**",
    "**/dist/**",
    "**/.next/**",
    "**/coverage/**",
    "**/.git/**",
  ];

  const filePaths = await fg(patterns, {
    cwd: repoPath,
    ignore,
    absolute: true,
  });

  const files = await Promise.all(
    filePaths.map(async (filePath) => {
      const content = await fs.readFile(filePath, "utf-8");
      // Convert absolute path to relative for cleaner output
      const relativePath = filePath.replace(repoPath + "/", "");
      return {
        path: relativePath,
        content,
      };
    })
  );

  return files;
}

export async function getFileStats(files: Array<{ path: string; content: string }>) {
  const totalSize = files.reduce((sum, f) => sum + f.content.length, 0);
  return {
    fileCount: files.length,
    totalSize,
    avgSize: Math.round(totalSize / files.length),
  };
}