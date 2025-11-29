#!/usr/bin/env node
"use strict";
// src/index.ts
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_server_js_1 = require("./mcp-server.js");
function parseArgs() {
    const args = process.argv.slice(2);
    let apiKey;
    let apiUrl;
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === "--api-key" && args[i + 1]) {
            apiKey = args[i + 1];
            i++;
        }
        else if (arg === "--api-url" && args[i + 1]) {
            apiUrl = args[i + 1];
            i++;
        }
        else if (arg === "--help" || arg === "-h") {
            showHelp();
            process.exit(0);
        }
        else if (arg === "--version" || arg === "-v") {
            console.log("cantena-mcp v1.0.0");
            process.exit(0);
        }
    }
    // Try environment variables if not provided via CLI
    apiKey = apiKey || process.env.CANTENA_API_KEY;
    apiUrl = apiUrl || process.env.CANTENA_API_URL;
    return { apiKey, apiUrl };
}
function showHelp() {
    console.log(`
Cantena MCP Server - Code Intelligence for AI IDEs

USAGE:
  cantena-mcp [OPTIONS]

OPTIONS:
  --api-key <key>     Cantena API key (or set CANTENA_API_KEY env var)
  --api-url <url>     Cantena API URL (default: https://api.cantena.dev)
  --help, -h          Show this help message
  --version, -v       Show version

ENVIRONMENT VARIABLES:
  CANTENA_API_KEY     Your Cantena API key
  CANTENA_API_URL     Custom API URL (optional)

EXAMPLES:
  # Using command line argument
  cantena-mcp --api-key sk_live_abc123...

  # Using environment variable
  export CANTENA_API_KEY=sk_live_abc123...
  cantena-mcp

  # Custom API URL
  cantena-mcp --api-key sk_live_abc123... --api-url https://custom.api.com

SETUP:
  Add this to your IDE's MCP configuration:

  Cursor (.cursor/mcp.json):
  {
    "mcpServers": {
      "cantena": {
        "command": "npx",
        "args": ["-y", "cantena-mcp", "--api-key", "YOUR_API_KEY"]
      }
    }
  }

  Windsurf (~/.codeium/windsurf/mcp_config.json):
  {
    "mcpServers": {
      "cantena": {
        "command": "npx",
        "args": ["-y", "cantena-mcp", "--api-key", "YOUR_API_KEY"]
      }
    }
  }

For more information, visit: https://cantena.dev/docs
  `);
}
async function main() {
    const { apiKey, apiUrl } = parseArgs();
    if (!apiKey) {
        console.error("Error: API key is required");
        console.error("");
        console.error("Provide it via:");
        console.error("  --api-key flag: cantena-mcp --api-key sk_live_abc123...");
        console.error("  Environment variable: export CANTENA_API_KEY=sk_live_abc123...");
        console.error("");
        console.error("Run 'cantena-mcp --help' for more information");
        process.exit(1);
    }
    try {
        const server = new mcp_server_js_1.CantenaMCPServer(apiKey, apiUrl);
        await server.start();
        // Keep process running
        process.on("SIGINT", () => {
            console.error("\n[Cantena MCP] Shutting down...");
            process.exit(0);
        });
    }
    catch (error) {
        console.error("[Cantena MCP] Fatal error:", error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map