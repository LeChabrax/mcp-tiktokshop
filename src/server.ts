import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createClientFromEnv } from "./api/client.js";
import { registerOrderTools } from "./tools/orders.js";
import { registerConversationTools } from "./tools/conversations.js";
import { registerReviewTools } from "./tools/reviews.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "mcp-tiktokshop",
    version: "0.1.0",
  });

  const client = createClientFromEnv();

  registerOrderTools(server, client);
  registerConversationTools(server, client);
  registerReviewTools(server, client);

  return server;
}
