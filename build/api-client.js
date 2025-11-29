"use strict";
// src/api-client.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CantenaAPIClient = void 0;
const node_fetch_1 = __importDefault(require("node-fetch"));
class CantenaAPIClient {
    apiUrl;
    apiKey;
    constructor(apiKey, apiUrl) {
        this.apiKey = apiKey;
        this.apiUrl = apiUrl || process.env.CANTENA_API_URL || "https://cantena-kray0lj35-estivens-projects-2cb34d0d.vercel.app";
    }
    /**
     * Analyze a repository and generate the code graph
     */
    async analyzeRepository(files) {
        const url = `${this.apiUrl}/api/analyze`;
        try {
            const response = await (0, node_fetch_1.default)(url, {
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
            const data = await response.json();
            return data;
        }
        catch (error) {
            if (error instanceof Error) {
                throw new Error(`Failed to analyze repository: ${error.message}`);
            }
            throw error;
        }
    }
    /**
     * Calculate blast radius from a specific node
     */
    async calculateBlastRadius(graph, nodeId, radius = 2) {
        const url = `${this.apiUrl}/api/blast-radius`;
        try {
            const response = await (0, node_fetch_1.default)(url, {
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
            const data = await response.json();
            return data;
        }
        catch (error) {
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
    async healthCheck() {
        try {
            const response = await (0, node_fetch_1.default)(`${this.apiUrl}/api/health`);
            return response.ok;
        }
        catch {
            return false;
        }
    }
}
exports.CantenaAPIClient = CantenaAPIClient;
//# sourceMappingURL=api-client.js.map