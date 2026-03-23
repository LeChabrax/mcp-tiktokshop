import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { TikTokShopClient } from "../api/client.js";
import { searchReviews, replyToReview } from "../api/reviews.js";

export function registerReviewTools(server: McpServer, client: TikTokShopClient) {
  server.registerTool(
    "list_reviews",
    {
      title: "List Product Reviews",
      description: "List product reviews/ratings from customers. Can filter by product and rating range.",
      inputSchema: {
        page_size: z.number().min(1).max(50).optional().describe("Number of reviews per page (1-50, default 20)"),
        page_token: z.string().optional().describe("Pagination token from a previous response"),
        product_id: z.string().optional().describe("Filter reviews for a specific product ID"),
        min_rating: z.number().min(1).max(5).optional().describe("Minimum star rating filter (1-5)"),
        max_rating: z.number().min(1).max(5).optional().describe("Maximum star rating filter (1-5)"),
      },
    },
    async (args) => {
      try {
        const result = await searchReviews(client, args);
        return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.registerTool(
    "reply_to_review",
    {
      title: "Reply to Review",
      description: "Post a seller reply to a customer product review.",
      inputSchema: {
        review_id: z.string().describe("The review ID to reply to"),
        content: z.string().min(1).describe("The reply text to post on the review"),
      },
    },
    async ({ review_id, content }) => {
      try {
        const result = await replyToReview(client, review_id, content);
        return { content: [{ type: "text" as const, text: `Reply posted successfully. ${JSON.stringify(result)}` }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
