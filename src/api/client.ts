import crypto from "node:crypto";

export interface TikTokConfig {
  appKey: string;
  appSecret: string;
  accessToken: string;
  shopCipher?: string;
  baseUrl?: string;
  apiVersion?: string;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  request_id?: string;
}

export class TikTokShopClient {
  private config: Required<Pick<TikTokConfig, "appKey" | "appSecret" | "accessToken">> &
    TikTokConfig;

  constructor(config: TikTokConfig) {
    this.config = {
      baseUrl: "https://open-api.tiktokglobalshop.com",
      apiVersion: "202309",
      ...config,
    };
  }

  private generateSign(
    path: string,
    params: Record<string, string>,
  ): string {
    // 1. Exclude 'sign' and 'access_token' from params
    const filteredParams = Object.entries(params)
      .filter(([key]) => key !== "sign" && key !== "access_token")
      .sort(([a], [b]) => a.localeCompare(b));

    // 2. Concatenate sorted key-value pairs
    const paramString = filteredParams.map(([k, v]) => `${k}${v}`).join("");

    // 3. Build sign string: secret + path + params + secret
    const signString =
      this.config.appSecret + path + paramString + this.config.appSecret;

    // 4. HMAC-SHA256 hex
    return crypto
      .createHmac("sha256", this.config.appSecret)
      .update(signString)
      .digest("hex");
  }

  async request<T = unknown>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    params?: Record<string, string>,
  ): Promise<ApiResponse<T>> {
    const timestamp = Math.floor(Date.now() / 1000).toString();

    const queryParams: Record<string, string> = {
      app_key: this.config.appKey,
      timestamp,
      access_token: this.config.accessToken,
      ...params,
    };

    if (this.config.shopCipher) {
      queryParams.shop_cipher = this.config.shopCipher;
    }

    const fullPath = `/${path}`;
    const sign = this.generateSign(fullPath, queryParams);
    queryParams.sign = sign;

    const queryString = new URLSearchParams(queryParams).toString();
    const url = `${this.config.baseUrl}${fullPath}?${queryString}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-tts-access-token": this.config.accessToken,
    };

    const response = await fetch(url, { method, headers });

    const responseText = await response.text();
    let data: ApiResponse<T>;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        `TikTok Shop API error: ${response.status} - ${responseText.slice(0, 200)}`
      );
    }

    return data;
  }

  async get<T = unknown>(
    path: string,
    params?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("GET", path, params);
  }

  async post<T = unknown>(
    path: string,
    params?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.request<T>("POST", path, params);
  }
}

export function createClientFromEnv(): TikTokShopClient {
  const appKey = process.env.TIKTOK_SHOP_APP_KEY;
  const appSecret = process.env.TIKTOK_SHOP_APP_SECRET;
  const accessToken = process.env.TIKTOK_SHOP_ACCESS_TOKEN;
  const shopCipher = process.env.TIKTOK_SHOP_SHOP_CIPHER;

  if (!appKey || !appSecret || !accessToken) {
    throw new Error(
      "Missing required environment variables: TIKTOK_SHOP_APP_KEY, TIKTOK_SHOP_APP_SECRET, TIKTOK_SHOP_ACCESS_TOKEN"
    );
  }

  return new TikTokShopClient({
    appKey,
    appSecret,
    accessToken,
    shopCipher,
  });
}
