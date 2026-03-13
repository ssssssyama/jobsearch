import type { RawJobListing } from "../types"
import { createHash } from "crypto"

interface BraveWebResult {
  title: string
  url: string
  description?: string
  meta_url?: { hostname: string }
}

interface BraveSearchResponse {
  web?: { results?: BraveWebResult[] }
}

function extractCompanyFromUrl(url: string, hostname: string): string {
  if (hostname.includes("wantedly")) return "Wantedly掲載企業"
  if (hostname.includes("green-japan")) return "Green掲載企業"
  if (hostname.includes("findy")) return "Findy掲載企業"
  if (hostname.includes("indeed")) return "Indeed掲載企業"
  if (hostname.includes("doda")) return "doda掲載企業"
  return hostname.split(".")[0] || "不明"
}

async function searchBrave(query: string): Promise<BraveWebResult[]> {
  const apiKey = process.env.BRAVE_SEARCH_API_KEY
  if (!apiKey) throw new Error("BRAVE_SEARCH_API_KEY is not set")

  const url = new URL("https://api.search.brave.com/res/v1/web/search")
  url.searchParams.set("q", query)
  url.searchParams.set("count", "10")
  url.searchParams.set("country", "JP")
  url.searchParams.set("lang", "ja")

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": apiKey,
    },
  })

  if (!res.ok) {
    console.error(`Brave Search error: ${res.status} ${res.statusText}`)
    return []
  }

  const data: BraveSearchResponse = await res.json()
  return data.web?.results ?? []
}

export async function fetchBraveJobs(
  skills: string[],
  desiredRoles: string[]
): Promise<RawJobListing[]> {
  // 職種ごとにクエリを生成（最大3職種まで）
  const roleQueries = desiredRoles.slice(0, 3).map(
    (role) => `フルリモート ${role} ${skills[0] ?? ""} 求人`
  )
  const queries = [
    ...roleQueries,
    `完全リモートワーク ${desiredRoles[0] ?? ""} 転職`,
    `フルリモート ${skills.slice(0, 2).join(" ")} 募集`,
  ]

  const allResults = await Promise.all(queries.map((q) => searchBrave(q)))
  const flat = allResults.flat()

  // URL重複排除
  const seen = new Set<string>()
  const unique: RawJobListing[] = []

  for (const result of flat) {
    if (seen.has(result.url)) continue
    seen.add(result.url)

    const hostname = result.meta_url?.hostname ?? new URL(result.url).hostname
    const id = createHash("md5").update(result.url).digest("hex").slice(0, 12)

    unique.push({
      id,
      source: "brave",
      title: result.title,
      company: extractCompanyFromUrl(result.url, hostname),
      snippet: result.description ?? "",
      url: result.url,
    })
  }

  return unique
}
