import axios from "axios";

export async function generateWithOllama(params: {
  baseUrl: string;
  model: string;
  prompt: string;
}): Promise<string> {
  const response = await axios.post(
    `${params.baseUrl}/api/generate`,
    {
      model: params.model,
      prompt: params.prompt,
      stream: false,
      options: {
        temperature: 0.1,
        top_p: 0.8,
        repeat_penalty: 1.1
      }
    },
    {
      timeout: 300000
    }
  );

  return response.data.response ?? "";
}