import type { RankedJob } from "@/lib/types"
import JobCard from "./JobCard"

interface Props {
  jobs: RankedJob[]
  totalFound: number
  totalFiltered: number
}

export default function JobList({ jobs, totalFound, totalFiltered }: Props) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        {totalFound}件を検索 → フルリモート{totalFiltered}件 → 上位{jobs.length}件を表示
      </p>
      {jobs.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium">フルリモート求人が見つかりませんでした</p>
          <p className="text-sm mt-1">条件を変えて再検索してみてください</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  )
}
