import { getGeminiClient, GEMINI_MODEL } from "./client"
import type { RawJobListing, UserProfile } from "../types"

interface FilterRankEntry {
  id: string
  score: number
  match_reason: string
}

interface FilterRankResponse {
  qualifying: FilterRankEntry[]
}

export async function filterAndRankJobs(
  jobs: RawJobListing[],
  profile: UserProfile
): Promise<Array<RawJobListing & { relevanceScore: number; matchReason: string }>> {
  if (jobs.length === 0) return []

  const genAI = getGeminiClient()
  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL })

  const jobsForPrompt = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    company: j.company,
    snippet: j.snippet,
    salary: j.salary,
  }))

  const prompt = `あなたはフルリモート求人の分類器かつ採用担当者です。
以下を一度に行ってください：
1. フルリモート（完全在宅・完全リモート・リモートワーク100%）の求人のみを選別する
2. 選別した求人について、候補者プロフィールとのマッチ度を0〜100でスコアリングする

【フルリモートの基準】
含める: 「フルリモート」「完全リモート」「完全在宅」「リモートワーク100%」「出社不要」
除外する: ハイブリッド、一部リモート、週○日出社、リモート記載なし、疑わしいもの

【雇用形態の基準】
含める: 正社員（正規雇用）のみ
除外する: フリーランス、業務委託、契約社員、派遣、副業・複業、アルバイト、インターン

【スコアリング基準（0〜100）】
- スキルの一致度（最重要）
- 経験年数との適合
- 希望職種との一致
- 給与条件（情報がある場合）

必ずJSON形式のみで返してください（マークダウン不要）:
{"qualifying": [{"id": "...", "score": 85, "match_reason": "PythonとAWSの経験が要件に合致"}]}

候補者プロフィール:
スキル: ${profile.skills.join(", ")}
経験年数: ${profile.yearsExperience}年
希望職種: ${profile.desiredRoles.join(", ")}
${profile.salaryMin ? `希望年収: ${profile.salaryMin}万円以上` : ""}

求人リスト:
${JSON.stringify(jobsForPrompt)}`

  const result = await model.generateContent(prompt)
  const text = result.response.text().trim().replace(/^```json\n?/, "").replace(/\n?```$/, "")

  try {
    const parsed: FilterRankResponse = JSON.parse(text)
    const rankMap = new Map<string, FilterRankEntry>(
      (parsed.qualifying ?? []).map((r) => [r.id, r])
    )

    return jobs
      .filter((j) => rankMap.has(j.id))
      .map((j) => {
        const entry = rankMap.get(j.id)!
        return {
          ...j,
          relevanceScore: entry.score,
          matchReason: entry.match_reason,
        }
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
  } catch {
    return jobs.map((j) => ({ ...j, relevanceScore: 50, matchReason: "" }))
  }
}
