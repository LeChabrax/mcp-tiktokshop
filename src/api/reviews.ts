import type { TikTokShopClient } from "./client.js";

export async function searchReviews(
  client: TikTokShopClient,
  params: {
    page_size?: number;
    page_token?: string;
    product_id?: string;
    min_rating?: number;
    max_rating?: number;
  }
) {
  const queryParams: Record<string, string> = {
    page_size: String(params.page_size ?? 20),
  };
  if (params.page_token) queryParams.page_token = params.page_token;
  if (params.product_id) queryParams.product_id = params.product_id;
  if (params.min_rating !== undefined) queryParams.min_rating = String(params.min_rating);
  if (params.max_rating !== undefined) queryParams.max_rating = String(params.max_rating);

  const response = await client.post(
    "product/202309/reviews/search",
    queryParams
  );

  if (response.code !== 0) {
    throw new Error(`TikTok API error (${response.code}): ${response.message}`);
  }

  return response.data;
}

export async function replyToReview(
  client: TikTokShopClient,
  reviewId: string,
  content: string
) {
  const response = await client.post(
    "product/202309/reviews/reply",
    {
      review_id: reviewId,
      content,
    }
  );

  if (response.code !== 0) {
    throw new Error(`TikTok API error (${response.code}): ${response.message}`);
  }

  return response.data;
}
