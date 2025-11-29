// src/api-client.ts

import fetch from "node-fetch";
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

export class CantenaAPIClient {
    private apiUrl: string;
    private apiKey: string;

    constructor(apiKey: string, apiUrl?: string) {
        this.apiKey = apiKey;
        this.apiUrl = apiUrl || process.env.CANTENA_API_URL || "https://cantena-kray0lj35-estivens-projects-2cb34d0d.vercel.app";
    }

    /**
     * Analyze a repository and generate the code graph
     */
    async analyzeRepository(files: SourceFile[]): Promise<GraphResponse> {
        const url = `${this.apiUrl}/api/analyze`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    files,
                    options: {
                        includeImports: true,
                        includeCalls: true,
                        includeExports: true,
                    },
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API error (${response.status}): ${errorText}`);
            }

            const data = await response.json() as GraphResponse;
            return data;
        } catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to analyze repository: ${error.message}`);
            }
            throw error;
        }
    }

    /**
     * Calculate blast radius from a specific node
     */
    async calculateBlastRadius(
        graph: GraphResponse,
        nodeId: string,
        radius: number = 2
    ): Promise<GraphResponse> {
        const url = `${this.apiUrl}/api/blast-radius`;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    graph,
                    nodeId,
                    radius,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API error (${response.status}): ${errorText}`);
            }

            const data = await response.json() as GraphResponse;
            return data;
        } catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to calculate blast radius: ${error.message}`);
            }
            throw error;
        }
    }

    /**
     * Search for specific code elements by name
     */
        /**
     * Health check
     */
    async healthCheck(): Promise<boolean> {
        try {
            const response = await fetch(`${this.apiUrl}/api/health`);
            return response.ok;
        } catch {
            return false;
        }
    }
}