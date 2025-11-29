export declare const TOOL_DEFINITIONS: {
    analyze_codebase: {
        name: string;
        description: string;
        inputSchema: {
            type: string;
            properties: {
                repoPath: {
                    type: string;
                    description: string;
                };
            };
        };
    };
    get_blast_radius: {
        name: string;
        description: string;
        inputSchema: {
            type: string;
            properties: {
                nodeId: {
                    type: string;
                    description: string;
                };
                radius: {
                    type: string;
                    description: string;
                    default: number;
                };
            };
            required: string[];
        };
    };
    search_code_elements: {
        name: string;
        description: string;
        inputSchema: {
            type: string;
            properties: {
                query: {
                    type: string;
                    description: string;
                };
                kind: {
                    type: string;
                    description: string;
                    enum: string[];
                };
            };
            required: string[];
        };
    };
};
//# sourceMappingURL=tool-definitions.d.ts.map