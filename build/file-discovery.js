"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.discoverSourceFiles = discoverSourceFiles;
exports.getFileStats = getFileStats;
const fast_glob_1 = __importDefault(require("fast-glob"));
const promises_1 = __importDefault(require("fs/promises"));
async function discoverSourceFiles(repoPath) {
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
    const filePaths = await (0, fast_glob_1.default)(patterns, {
        cwd: repoPath,
        ignore,
        absolute: true,
    });
    const files = await Promise.all(filePaths.map(async (filePath) => {
        const content = await promises_1.default.readFile(filePath, "utf-8");
        // Convert absolute path to relative for cleaner output
        const relativePath = filePath.replace(repoPath + "/", "");
        return {
            path: relativePath,
            content,
        };
    }));
    return files;
}
async function getFileStats(files) {
    const totalSize = files.reduce((sum, f) => sum + f.content.length, 0);
    return {
        fileCount: files.length,
        totalSize,
        avgSize: Math.round(totalSize / files.length),
    };
}
//# sourceMappingURL=file-discovery.js.map