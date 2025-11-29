export declare class CantenaMCPServer {
    private server;
    private apiClient;
    private cachedGraph;
    private currentRepoPath;
    constructor(apiKey: string, apiUrl?: string);
    private setupHandlers;
    private handleAnalyzeCodebase;
    private handleGetBlastRadius;
    private handleSearchCodeElements;
    private formatGraphSummary;
    private formatBlastRadiusSummary;
    private formatSearchResults;
    start(): Promise<void>;
}
//# sourceMappingURL=mcp-server.d.ts.map