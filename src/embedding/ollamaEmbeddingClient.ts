import axios from "axios";

export async function embedWithOllama(params: {
  baseUrl: string;
  model: string;
  text: string;
}): Promise<number[]> {
  const response = await axios.post(`${params.baseUrl}/api/embeddings`, {
    model: params.model,
    prompt: params.text
  });

  const embedding = response.data.embedding;

  if (!Array.isArray(embedding)) {
    throw new Error("Invalid embedding response from Ollama.");
  }

  return embedding;
}