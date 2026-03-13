export interface UserProfile {
  skills: string[]
  yearsExperience: number
  desiredRoles: string[]
  salaryMin?: number // 万円/年
}

export interface RawJobListing {
  id: string
  source: "brave"
  title: string
  company: string
  snippet: string
  url: string
  salary?: string
  postedAt?: string
}

export interface RankedJob extends RawJobListing {
  relevanceScore: number // 0-100
  matchReason: string
  summary: string // Claude生成の日本語2文要約
  isRemoteConfirmed: boolean
}

export interface SearchRequest {
  profile: UserProfile
  maxResults?: number
}

export interface SearchResponse {
  jobs: RankedJob[]
  searchedAt: string
  totalFound: number
  totalFiltered: number
}
