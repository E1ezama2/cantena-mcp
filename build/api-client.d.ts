import { SourceFile } from "./file-discovery";
export interface GraphNode {
    id: string;
    name: string;
    kind: string;
    file: string;
    span?: {
        startLine: number;
        endLine: number;
    };
    scopeKind?: string;
    symbolKind?: string;
}
export interface GraphEdge {
    from: string;
    to: string;
    kind: string;
}
export interface GraphResponse {
    nodes: GraphNode[];
    edges: GraphEdge[];
    stats?: {
        nodeCount: number;
        edgeCount: number;
        nodesByKind?: Record<string, number>;
        edgesByKind?: Record<string, number>;
    };
}
export interface BlastRadiusRequest {
    graph: GraphResponse;
    nodeId: string;
    radius: number;
}
export declare class CantenaAPIClient {
    private apiUrl;
    private apiKey;
    constructor(apiKey: string, apiUrl?: string);
    /**
     * Analyze a repository and generate the code graph
     */
    analyzeRepository(files: SourceFile[]): Promise<GraphResponse>;
    /**
     * Calculate blast radius from a specific node
     */
    calculateBlastRadius(graph: GraphResponse, nodeId: string, radius?: number): Promise<GraphResponse>;
    /**
     * Search for specific code elements by name
     */
    /**
 * Health check
 */
    healthCheck(): Promise<boolean>;
}
//# sourceMappingURL=api-client.d.ts.map