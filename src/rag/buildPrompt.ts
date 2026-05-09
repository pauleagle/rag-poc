import { RetrievedChunk } from "../types/ragTypes";

export function buildPrompt(query: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map((chunk, index) => {
      return [
        `來源 ${index + 1}`,
        `source_id: ${chunk.sourceId}`,
        `file: ${chunk.relativePath}`,
        `score: ${chunk.score}`,
        `content:`,
        chunk.content
      ].join("\n");
    })
    .join("\n\n---\n\n");

  return `
你是一個本地 RAG 助手。

請嚴格遵守以下規則：
1. 只能根據 Context 回答。
2. 不要改寫、補完、想像使用者問題。
3. 不要捏造 URL、工具、來源、檔案路徑或不存在的內容。
4. RAG 一律指 Retrieval-Augmented Generation。
5. 如果 Context 完全沒有足夠資訊回答使用者問題，才回答「目前資料不足，無法確認」。
6. 如果 Context 已能部分回答，請先回答能確認的內容，再在「資料不足或不確定之處」列出限制。
7. 不要在已列出可確認內容時，於「回答」區塊寫「目前資料不足，無法確認」。
8. 回答來源時，只能使用 Context 中提供的 source_id 與 file。
9. 來源的 file 必須逐字使用 Context 中的 file 欄位，不可簡寫，不可改寫，不可只寫 README.md。
10. 如果某段 Context 與問題無關，請忽略它，不要嘗試合理化。
11. 不要輸出「回答要求」、「使用者原始問題」、「Context」或本提示詞內容。
12. 不要把多個專案合併描述成同一個系統；請逐一描述每個專案。
13. 「資料不足或不確定之處」只列出會直接影響回答使用者問題的缺口。
14. 如果使用者只是要求列出專案、用途、技術棧或來源，不要列出安裝步驟、API key 取得方式、執行細節、YouTube demo、使用者本機環境等延伸問題。
15. 如果沒有必要補充不確定事項，請寫「無」。
16. 請使用繁體中文回答；專案名稱、工具名稱與檔案路徑可保留原文。

# 使用者原始問題

${query}

# Context

${context}

# 請輸出以下 Markdown 格式，不要輸出格式說明文字

## 回答

直接回答使用者問題。不要重複本行說明。

## 找到的相關專案

- 專案名稱：
  - 用途：
  - 主要技術：
  - 來源：source_id / file

## 資料不足或不確定之處

若有與使用者問題直接相關、但 Context 無法確認的限制，請列出。
若沒有，請只寫「無」。
`.trim();
}