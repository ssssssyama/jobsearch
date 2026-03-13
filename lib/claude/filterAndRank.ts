import type { RawJobListing, UserProfile } from "../types"

const REMOTE_KEYWORDS = ["フルリモート", "完全リモート", "完全在宅", "リモートワーク100", "出社不要", "フル在宅"]
const EXCLUDE_KEYWORDS = ["フリーランス", "業務委託", "週[1-9]日出社", "ハイブリッド", "一部リモート", "副業", "アルバイト", "インターン"]

function isFullRemote(text: string): boolean {
  const hasRemote = REMOTE_KEYWORDS.some((kw) => text.includes(kw))
  const isExcluded = EXCLUDE_KEYWORDS.some((kw) => new RegExp(kw).test(text))
  return hasRemote && !isExcluded
}

function scoreJob(job: RawJobListing, profile: UserProfile): number {
  const text = `${job.title} ${job.snippet}`.toLowerCase()
  let score = 50

  // スキルマッチ
  const skillMatches = profile.skills.filter((s) => text.includes(s.toLowerCase()))
  score += skillMatches.length * 8

  // 職種マッチ
  const roleMatches = profile.desiredRoles.filter((r) =>
    text.includes(r.toLowerCase().slice(0, 4))
  )
  score += roleMatches.length * 10

  return Math.min(score, 99)
}

export async function filterAndRankJobs(
  jobs: RawJobListing[],
  profile: UserProfile
): Promise<Array<RawJobListing & { relevanceScore: number; matchReason: string }>> {
  return jobs
    .filter((j) => isFullRemote(`${j.title} ${j.snippet}`))
    .map((j) => ({
      ...j,
      relevanceScore: scoreJob(j, profile),
      matchReason: "",
    }))
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
}
