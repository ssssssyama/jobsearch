import { getGeminiClient, GEMINI_MODEL } from "./client"
import type { RawJobListing } from "../types"

export async function filterRemoteJobs(jobs: RawJobListing[]): Promise<RawJobListing[]> {
  if (jobs.length === 0) return []

  const genAI = getGeminiClient()
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })

  const jobsForPrompt = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    company: j.company,
    snippet: j.snippet,
  }))

  const prompt = `あなたはフルリモート求人の分類器です。
以下のルールに従って、真にフルリモート（完全在宅・フルリモート）の求人IDのみを返してください。

【除外する求人】
- 週1〜数日リモート（ハイブリッド）
- 「リモート相談可」「一部リモート」
- 「出社あり」「週○日出社」
- リモートの記載が全くない求人

【含める求人】
- 「フルリモート」「完全リモート」「完全在宅」と明記されている求人
- 「リモートワーク100%」「出社不要」と明記されている求人

疑わしい場合は除外してください。
必ずJSON形式のみで返してください（マークダウン不要）: {"qualifying_ids": ["id1", "id2"]}

求人リスト:
${JSON.stringify(jobsForPrompt)}`

  const result = await model.generateContent(prompt)
  const text = result.response.text().trim().replace(/^\`\`\`json\n?/, "").replace(/\n?\`\`\`$/, "")

  try {
    const parsed = JSON.parse(text)
    const qualifyingIds = new Set<string>(parsed.qualifying_ids ?? [])
    return jobs.filter((j) => qualifyingIds.has(j.id))
  } catch {
    return jobs
  }
}
