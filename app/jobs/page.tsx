import Link from "next/link"
import JobList from "@/components/JobList"
import type { UserProfile, SearchResponse } from "@/lib/types"

interface Props {
  searchParams: Promise<{ profile?: string }>
}

async function searchJobs(profile: UserProfile): Promise<SearchResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  const res = await fetch(`${baseUrl}/api/jobs/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile }),
    cache: "no-store",
  })

  if (!res.ok) throw new Error("検索に失敗しました")
  return res.json()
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
