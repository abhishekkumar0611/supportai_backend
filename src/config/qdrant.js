
import { QdrantClient } from "@qdrant/js-client-rest";

let qdrantClient;

export const getQdrantClient = () => {
  if (!qdrantClient) {
    const url = process.env.QDRANT_URL;

    if (!url) {
      throw new Error("QDRANT_URL is not configured");
    }

    qdrantClient = new QdrantClient({
      url,
      apiKey: process.env.QDRANT_API_KEY || undefined,
    });
  }

  return qdrantClient;
};

export default getQdrantClient;
