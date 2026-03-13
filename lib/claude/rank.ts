import { getGeminiClient, GEMINI_MODEL } from "./client"
import type { RawJobListing, UserProfile } from "../types"

interface RankingEntry {
  id: string
  score: number
  match_reason: string
}

export async function rankJobs(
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

  const prompt = `あなたは技術系の採用担当者です。
候補者のプロフィールと求人リストを照らし合わせ、マッチ度をスコアリングしてください。

スコアリング基準（0〜100）:
- スキルの一致度（最重要）
- 経験年数との適合
- 希望職種との一致
- 給与条件（情報がある場合）

必ずJSON形式のみで返してください（マークダウン不要）:
{"rankings": [{"id": "...", "score": 85, "match_reason": "PythonとAWSの経験が要件に合致"}]}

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
    const parsed = JSON.parse(text)
    const rankMap = new Map<string, RankingEntry>(
      (parsed.rankings ?? []).map((r: RankingEntry) => [r.id, r])
    )

    return jobs
      .map((j) => {
        const ranking = rankMap.get(j.id)
        return {
          ...j,
          relevanceScore: ranking?.score ?? 0,
          matchReason: ranking?.match_reason ?? "",
        }
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
  } catch {
    return jobs.map((j) => ({ ...j, relevanceScore: 50, matchReason: "" }))
  }
}
