export interface SourceFile {
    path: string;
    content: string;
}
export declare function discoverSourceFiles(repoPath: string): Promise<SourceFile[]>;
export declare function getFileStats(files: Array<{
    path: string;
    content: string;
}>): Promise<{
    fileCount: number;
    totalSize: number;
    avgSize: number;
}>;
//# sourceMappingURL=file-discovery.d.ts.map