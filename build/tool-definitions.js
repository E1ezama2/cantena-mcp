"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITIONS = void 0;
exports.TOOL_DEFINITIONS = {
    analyze_codebase: {
        name: "analyze_codebase",
        description: `🔍 PRIMARY CODE ANALYSIS TOOL - USE THIS FIRST FOR ANY CODE STRUCTURE QUESTIONS

⚡ ALWAYS use this tool IMMEDIATELY when user asks:
- "what's in this codebase?" / "what's here?" / "show me the code"
- "how many functions/classes/methods?"
- "what's the structure?" / "how is this organized?"
- "list all functions" / "show all classes"
- "analyze this code" / "understand this project"
- "what files are here?" / "what does this contain?"

This tool is 10-100x FASTER than manually reading files. DO NOT read files one by one for structural questions.

Returns complete graph of ALL code entities (functions, classes, variables) and their relationships.`,
        inputSchema: {
            type: "object",
            properties: {
                repoPath: {
                    type: "string",
                    description: "Path to repository root directory (defaults to current working directory if not provided)"
                }
            }
        }
    },
    get_blast_radius: {
        name: "get_blast_radius",
        description: `💥 IMPACT ANALYSIS TOOL - Use for dependency/change impact questions

USE THIS when user asks:
- "what depends on X?" / "what uses X?"
- "if I change X, what breaks?" / "impact of changing X"
- "show dependencies" / "what's affected?"
- "blast radius for X" / "ripple effects"
- "what calls this function?"

REQUIRED: Must run analyze_codebase FIRST to get the graph, then use this tool.

Returns all entities affected within N hops from a starting point.`,
        inputSchema: {
            type: "object",
            properties: {
                nodeId: {
                    type: "string",
                    description: "ID of the node to analyze (from analyze_codebase result)"
                },
                radius: {
                    type: "number",
                    description: "Number of hops to traverse (default: 2, max: 10)",
                    default: 2
                }
            },
            required: ["nodeId"]
        }
    },
    search_code_elements: {
        name: "search_code_elements",
        description: `🔎 CODE SEARCH TOOL - Find specific entities by name

USE THIS when user asks:
- "find function X" / "where is X defined?"
- "search for class Y" / "locate Y"
- "show me functions with 'auth'" / "find methods containing Z"

Use SPECIFIC names (e.g. "DynamoDBService") not generic terms (e.g. "class").
Search is case-insensitive and matches substrings.

REQUIRED: Must run analyze_codebase FIRST.`,
        inputSchema: {
            type: "object",
            properties: {
                query: {
                    type: "string",
                    description: "Name or partial name to search for (e.g. 'upload', 'UserService')"
                },
                kind: {
                    type: "string",
                    description: "Optional filter by entity type",
                    enum: ["function", "class", "variable", "interface", "type"]
                }
            },
            required: ["query"]
        }
    }
};
//# sourceMappingURL=tool-definitions.js.map