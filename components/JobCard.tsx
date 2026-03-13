import type { RankedJob } from "@/lib/types"

interface Props {
  job: RankedJob
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 75 ? "bg-green-100 text-green-800" :
    score >= 50 ? "bg-yellow-100 text-yellow-800" :
    "bg-gray-100 text-gray-600"

  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      マッチ度 {score}%
    </span>
  )
}

export default function JobCard({ job }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="font-bold text-gray-900 text-base leading-snug">{job.title}</h2>
          <p className="text-sm text-gray-500 mt-0.5">{job.company}</p>
        </div>
        <ScoreBadge score={job.relevanceScore} />
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
          ✓ フルリモート確認済み
        </span>
        {job.salary && (
          <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">
            {job.salary}
          </span>
        )}
      </div>

      <p className="text-sm text-gray-700 leading-relaxed mb-3">{job.summary}</p>

      {job.matchReason && (
        <p className="text-xs text-gray-500 mb-3 border-l-2 border-blue-200 pl-2">
          {job.matchReason}
        </p>
      )}

      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block w-full text-center py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        求人を見る →
      </a>
    </div>
  )
}
