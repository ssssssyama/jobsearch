import { getGeminiClient, GEMINI_MODEL } from "./client"
import type { RawJobListing } from "../types"

export async function summarizeJob(job: RawJobListing): Promise<string> {
  const genAI = getGeminiClient()
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })

  const prompt = `求人票を日本語2文で要約してください。
技術スタック・仕事内容・魅力的なポイントを中心に、転職者が読んで興味を持てる内容にしてください。
要約のみを返し、前置きや説明は不要です。

会社名: ${job.company}
ポジション: ${job.title}
${job.snippet}`

  const result = await model.generateContent(prompt)
  return result.response.text().trim() || job.snippet
}
