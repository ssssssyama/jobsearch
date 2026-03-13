import Link from "next/link"
import JobList from "@/components/JobList"
import type { UserProfile, SearchResponse, RankedJob } from "@/lib/types"
import { fetchBraveJobs } from "@/lib/sources/brave"
import { filterAndRankJobs } from "@/lib/claude/filterAndRank"
import { cacheGet, cacheSet, makeCacheKey } from "@/lib/cache"

export const maxDuration = 60

interface Props {
  searchParams: Promise<{ profile?: string }>
}

async function searchJobs(profile: UserProfile): Promise<SearchResponse> {
  const cacheKey = makeCacheKey({ profile })
  const cached = cacheGet<SearchResponse>(cacheKey)
  if (cached) return cached

  const rawJobs = await fetchBraveJobs(profile.skills, profile.desiredRoles)
  const totalFound = rawJobs.length

  if (rawJobs.length === 0) {
    return { jobs: [], searchedAt: new Date().toISOString(), totalFound: 0, totalFiltered: 0 }
  }

  const ranked = await filterAndRankJobs(rawJobs, profile)
  const totalFiltered = ranked.length

  const jobs: RankedJob[] = ranked.map((job) => ({
    ...job,
    summary: job.snippet,
    isRemoteConfirmed: true,
  }))

  const response: SearchResponse = {
    jobs,
    searchedAt: new Date().toISOString(),
    totalFound,
    totalFiltered,
  }
  cacheSet(cacheKey, response)
  return response
}

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams
  const profileStr = params.profile

  if (!profileStr) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">プロフィールが指定されていません</p>
          <Link href="/" className="text-blue-600 hover:underline">トップに戻る</Link>
        </div>
      </main>
    )
  }

  let profile: UserProfile
  try {
    profile = JSON.parse(decodeURIComponent(profileStr))
  } catch {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">プロフィールの読み込みに失敗しました</p>
      </main>
    )
  }

  let data: SearchResponse
  try {
    data = await searchJobs(profile)
  } catch (e) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="text-sm text-blue-600 hover:underline mb-4 inline-block">← 条件を変えて再検索</Link>
          <p className="text-red-600">エラーが発生しました。しばらく経ってから再試行してください。</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">フルリモート求人</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {profile.desiredRoles.join("・")} / {profile.skills.join(", ")} / 経験{profile.yearsExperience}年
            </p>
          </div>
          <Link
            href="/"
            className="text-sm px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            ← 再検索
          </Link>
        </div>

        <JobList
          jobs={data.jobs}
          totalFound={data.totalFound}
          totalFiltered={data.totalFiltered}
        />
      </div>
    </main>
  )
}
