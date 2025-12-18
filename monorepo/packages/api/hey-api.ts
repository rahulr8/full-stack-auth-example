import type { CreateClientConfig } from "./generated/client.gen";

const getAccessToken = () => {
  // Check if we're in browser environment
  if (typeof window !== "undefined") {
    // Only read from secure cookies
    const cookies = document.cookie.split(";");
    const tokenCookie = cookies.find((cookie) =>
      cookie.trim().startsWith("access_token=")
    );
    if (tokenCookie) {
      return tokenCookie.split("=")[1];
    }
  }

  return null;
};

export const createClientConfig: CreateClientConfig = (config) => {
  return {
    ...config,
    baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL,
    credentials: "include",
    auth: (authConfig) => {
      const accessToken = getAccessToken();
      if (!accessToken) {
        throw new Error("No access token available");
      }
      return accessToken;
    },
  };
};
