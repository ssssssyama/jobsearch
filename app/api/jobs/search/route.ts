import { NextRequest, NextResponse } from "next/server"

export const maxDuration = 60
import { z } from "zod"
import { fetchBraveJobs } from "@/lib/sources/brave"
import { filterAndRankJobs } from "@/lib/claude/filterAndRank"
import { summarizeJob } from "@/lib/claude/summarize"
import { cacheGet, cacheSet, makeCacheKey } from "@/lib/cache"
import type { RankedJob, SearchResponse } from "@/lib/types"

const ProfileSchema = z.object({
  skills: z.array(z.string()).min(1),
  yearsExperience: z.number().min(0).max(50),
  desiredRoles: z.array(z.string()).min(1),
  salaryMin: z.number().optional(),
})

const SearchRequestSchema = z.object({
  profile: ProfileSchema,
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = SearchRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.issues }, { status: 400 })
    }

    const { profile } = parsed.data

    // キャッシュチェック（同じプロフィールは30分間再利用）
    const cacheKey = makeCacheKey({ profile })
    const cached = cacheGet<SearchResponse>(cacheKey)
    if (cached) {
      console.log("[cache] hit")
      return NextResponse.json(cached)
    }

    // 1. Brave Searchで求人を取得
    const t0 = Date.now()
    const rawJobs = await fetchBraveJobs(profile.skills, profile.desiredRoles)
    console.log(`[timing] brave search: ${Date.now() - t0}ms, ${rawJobs.length} jobs`)

    const totalFound = rawJobs.length

    if (rawJobs.length === 0) {
      const response: SearchResponse = {
        jobs: [],
        searchedAt: new Date().toISOString(),
        totalFound: 0,
        totalFiltered: 0,
      }
      return NextResponse.json(response)
    }

    // 2. Geminiでフルリモート判定＋マッチ度ランキングを一括処理
    const t1 = Date.now()
    const ranked = await filterAndRankJobs(rawJobs, profile)
    console.log(`[timing] filter+rank: ${Date.now() - t1}ms, ${ranked.length} remote jobs`)

    const totalFiltered = ranked.length

    if (ranked.length === 0) {
      const response: SearchResponse = {
        jobs: [],
        searchedAt: new Date().toISOString(),
        totalFound,
        totalFiltered: 0,
      }
      return NextResponse.json(response)
    }

    // 3. 全件を並列で要約
    const t2 = Date.now()
    const summaries = await Promise.all(ranked.map((job) => summarizeJob(job)))
    console.log(`[timing] summarize ${ranked.length} jobs: ${Date.now() - t2}ms`)

    const jobs: RankedJob[] = ranked.map((job, i) => ({
      ...job,
      summary: summaries[i],
      isRemoteConfirmed: true,
    }))

    const response: SearchResponse = {
      jobs,
      searchedAt: new Date().toISOString(),
      totalFound,
      totalFiltered,
    }

    cacheSet(cacheKey, response)
    console.log(`[timing] total: ${Date.now() - t0}ms`)
    return NextResponse.json(response)
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
