"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.CantenaMCPServer = void 0;
// src/mcp-server.ts
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const api_client_1 = require("./api-client");
const file_discovery_1 = require("./file-discovery");
const tool_definitions_1 = require("./tool-definitions");
class CantenaMCPServer {
    server;
    apiClient;
    cachedGraph = null;
    currentRepoPath = process.cwd();
    constructor(apiKey, apiUrl) {
        this.apiClient = new api_client_1.CantenaAPIClient(apiKey, apiUrl);
        this.server = new index_js_1.Server({
            name: "cantena-code-intelligence",
            version: "1.0.0",
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupHandlers();
    }
    setupHandlers() {
        // List available tools
        this.server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
            return {
                tools: Object.values(tool_definitions_1.TOOL_DEFINITIONS).map((tool) => ({
                    name: tool.name,
                    description: tool.description,
                    inputSchema: tool.inputSchema,
                })),
            };
        });
        // Handle tool calls
        this.server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
            const toolName = request.params.name;
            const args = request.params.arguments || {};
            console.error(`[Cantena] Tool called: ${toolName}`);
            try {
                let result;
                switch (toolName) {
                    case "analyze_codebase":
                        result = await this.handleAnalyzeCodebase(args);
                        break;
                    case "get_blast_radius":
                        result = await this.handleGetBlastRadius(args);
                        break;
                    case "search_code_elements":
                        result = await this.handleSearchCodeElements(args);
                        break;
                    default:
                        throw new Error(`Unknown tool: ${toolName}`);
                }
                return {
                    content: [
                        {
                            type: "text",
                            text: result,
                        },
                    ],
                };
            }
            catch (error) {
                console.error(`[Cantena] Error in ${toolName}:`, error);
                return {
                    content: [
                        {
                            type: "text",
                            text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    async handleAnalyzeCodebase(args) {
        try {
            // Default to current working directory if no path provided
            const repoPath = args.repoPath || process.cwd();
            console.error(`[Cantena] Analyzing repository at: ${repoPath}`);
            // Check if path is a file instead of directory
            const fs = await Promise.resolve().then(() => __importStar(require('fs/promises')));
            const stats = await fs.stat(repoPath);
            if (!stats.isDirectory()) {
                // If it's a file, use its parent directory
                const path = await Promise.resolve().then(() => __importStar(require('path')));
                const dirPath = path.dirname(repoPath);
                console.error(`[Cantena] Path is a file, using parent directory: ${dirPath}`);
                return this.handleAnalyzeCodebase({ repoPath: dirPath });
            }
            const files = await (0, file_discovery_1.discoverSourceFiles)(repoPath);
            if (files.length === 0) {
                return "No source files found in the repository. Make sure the directory contains .ts, .tsx, .js, or .jsx files.";
            }
            console.error(`[Cantena] Discovered ${files.length} files`);
            const graph = await this.apiClient.analyzeRepository(files);
            // Cache for subsequent operations
            this.cachedGraph = graph;
            return this.formatGraphSummary(graph);
        }
        catch (error) {
            console.error("[Cantena] Analysis error:", error);
            throw new Error(`Failed to analyze repository: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    async handleGetBlastRadius(args) {
        const { nodeId, radius = 2 } = args;
        if (!nodeId) {
            throw new Error("nodeId is required");
        }
        // Use cached graph if available, otherwise analyze first
        if (!this.cachedGraph) {
            console.error("[Cantena MCP] No cached graph, analyzing codebase first...");
            const files = await (0, file_discovery_1.discoverSourceFiles)(this.currentRepoPath);
            this.cachedGraph = await this.apiClient.analyzeRepository(files);
        }
        console.error(`[Cantena MCP] Calculating blast radius for node ${nodeId} (radius: ${radius})...`);
        const result = await this.apiClient.calculateBlastRadius(this.cachedGraph, nodeId, radius);
        const summary = this.formatBlastRadiusSummary(result, nodeId, radius);
        return summary;
    }
    async handleSearchCodeElements(args) {
        try {
            const { query, kind } = args;
            if (!this.cachedGraph) {
                throw new Error("No cached graph. Please run analyze_codebase first.");
            }
            if (!query || query.trim() === "") {
                throw new Error("query is required and must not be empty");
            }
            const lowerQuery = query.toLowerCase();
            const results = this.cachedGraph.nodes.filter((node) => {
                const nameMatch = node.name.toLowerCase().includes(lowerQuery);
                const kindMatch = !kind || node.kind === kind || node.symbolKind === kind;
                return nameMatch && kindMatch;
            });
            return this.formatSearchResults(results, query);
        }
        catch (error) {
            console.error("[Cantena] Search error:", error);
            throw new Error(`Failed to search code elements: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    }
    formatGraphSummary(graph) {
        let output = "# Codebase Analysis\n\n";
        output += `**Total Entities:** ${graph.nodes.length}\n`;
        output += `**Total Relationships:** ${graph.edges.length}\n\n`;
        // Group nodes by kind
        const nodesByKind = {};
        graph.nodes.forEach((node) => {
            nodesByKind[node.kind] = (nodesByKind[node.kind] || 0) + 1;
        });
        output += "## Code Elements\n\n";
        Object.entries(nodesByKind)
            .sort(([, a], [, b]) => b - a)
            .forEach(([kind, count]) => {
            output += `- **${kind}**: ${count}\n`;
        });
        // Group edges by kind
        const edgesByKind = {};
        graph.edges.forEach((edge) => {
            edgesByKind[edge.kind] = (edgesByKind[edge.kind] || 0) + 1;
        });
        output += "\n## Relationships\n\n";
        Object.entries(edgesByKind)
            .sort(([, a], [, b]) => b - a)
            .forEach(([kind, count]) => {
            output += `- **${kind}**: ${count}\n`;
        });
        // Sample some key entities
        output += "\n## Key Entities (Sample)\n\n";
        const sampleSize = Math.min(10, graph.nodes.length);
        graph.nodes.slice(0, sampleSize).forEach((node) => {
            output += `- **${node.name}** (${node.kind}) - \`${node.file}\``;
            if (node.span) {
                output += ` line ${node.span.startLine}`;
            }
            output += "\n";
        });
        if (graph.nodes.length > sampleSize) {
            output += `\n*...and ${graph.nodes.length - sampleSize} more entities*\n`;
        }
        return output;
    }
    formatBlastRadiusSummary(result, nodeId, radius) {
        const startNode = result.nodes.find((n) => n.id === nodeId);
        let output = `# Blast Radius Analysis\n\n`;
        output += `**Starting Node:** ${startNode?.name || nodeId} (${startNode?.kind || "unknown"})\n`;
        output += `**Radius:** ${radius} hops\n\n`;
        output += `**Affected Entities:** ${result.nodes.length}\n`;
        output += `**Relationships:** ${result.edges.length}\n\n`;
        output += "## Affected Code Elements\n\n";
        result.nodes.forEach((node) => {
            if (node.id !== nodeId) {
                // Skip the starting node
                output += `- **${node.name}** (${node.kind}) - \`${node.file}\``;
                if (node.span) {
                    output += ` line ${node.span.startLine}`;
                }
                output += "\n";
            }
        });
        return output;
    }
    formatSearchResults(results, query) {
        let output = `# Search Results for "${query}"\n\n`;
        output += `**Found:** ${results.length} matches\n\n`;
        if (results.length === 0) {
            output += "No matching code elements found.\n";
        }
        else {
            results.forEach((node) => {
                output += `- **${node.name}** (${node.kind}) - \`${node.file}\``;
                if (node.span) {
                    output += ` line ${node.span.startLine}`;
                }
                output += "\n";
            });
        }
        return output;
    }
    async start() {
        const transport = new stdio_js_1.StdioServerTransport();
        await this.server.connect(transport);
        console.error("[Cantena MCP] Server running on stdio");
        console.error(`[Cantena MCP] Working directory: ${this.currentRepoPath}`);
        console.error("[Cantena MCP] Ready to analyze code!");
    }
}
exports.CantenaMCPServer = CantenaMCPServer;
//# sourceMappingURL=mcp-server.js.map