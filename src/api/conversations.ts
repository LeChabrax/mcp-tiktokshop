import type { TikTokShopClient } from "./client.js";

export async function listConversations(
  client: TikTokShopClient,
  pageSize?: number,
  pageToken?: string
) {
  const params: Record<string, string> = {
    page_size: String(pageSize ?? 20),
  };
  if (pageToken) params.page_token = pageToken;

  const response = await client.post(
    "customer_service/202309/conversations/search",
    params
  );

  if (response.code !== 0) {
    throw new Error(`TikTok API error (${response.code}): ${response.message}`);
  }

  return response.data;
}

export async function getConversationMessages(
  client: TikTokShopClient,
  conversationId: string,
  pageSize?: number,
  pageToken?: string
) {
  const params: Record<string, string> = {
    conversation_id: conversationId,
    page_size: String(pageSize ?? 20),
  };
  if (pageToken) params.page_token = pageToken;

  const response = await client.get(
    "customer_service/202309/conversations/messages",
    params
  );

  if (response.code !== 0) {
    throw new Error(`TikTok API error (${response.code}): ${response.message}`);
  }

  return response.data;
}

export async function sendMessage(
  client: TikTokShopClient,
  conversationId: string,
  content: string
) {
  const response = await client.post(
    "customer_service/202309/conversations/messages",
    {
      conversation_id: conversationId,
      content,
      message_type: "text",
    }
  );

  if (response.code !== 0) {
    throw new Error(`TikTok API error (${response.code}): ${response.message}`);
  }

  return response.data;
}
