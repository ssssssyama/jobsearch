"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { UserProfile } from "@/lib/types"

const SKILL_OPTIONS = [
  "Python", "Django", "FastAPI",
  "TypeScript", "JavaScript", "React", "Next.js", "Vue.js",
  "Node.js", "Go", "Java", "Kotlin", "Swift",
  "C#", ".NET", "PHP", "Ruby on Rails",
  "AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform",
  "PostgreSQL", "MySQL", "MongoDB", "Redis",
  "機械学習", "生成AI", "LLM",
]

const ROLE_OPTIONS = [
  // 開発系
  "バックエンドエンジニア",
  "フロントエンドエンジニア",
  "フルスタックエンジニア",
  "モバイルエンジニア（iOS/Android）",
  "インフラ・SREエンジニア",
  "データエンジニア",
  "MLエンジニア",
  "テックリード",
  "エンジニアリングマネージャー",
  // 事業会社・社内IT系
  "社内SE・情報システム",
  "事業会社Webエンジニア",
  "Webディレクター・Web担当者",
  "ITコンサルタント",
  "スクラムマスター・アジャイルコーチ",
]

export default function ProfileForm() {
  const router = useRouter()
  const [skills, setSkills] = useState<string[]>([])
  const [customSkillInput, setCustomSkillInput] = useState("")
  const [yearsExperience, setYearsExperience] = useState(5)
  const [desiredRoles, setDesiredRoles] = useState<string[]>([])
  const [customRoleInput, setCustomRoleInput] = useState("")
  const [salaryMin, setSalaryMin] = useState<number | undefined>()
  const [isLoading, setIsLoading] = useState(false)

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  function addCustomSkill() {
    const trimmed = customSkillInput.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed])
    }
    setCustomSkillInput("")
  }

  function toggleRole(role: string) {
    setDesiredRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    )
  }

  function addCustomRole() {
    const trimmed = customRoleInput.trim()
    if (trimmed && !desiredRoles.includes(trimmed)) {
      setDesiredRoles((prev) => [...prev, trimmed])
    }
    setCustomRoleInput("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (skills.length === 0 || desiredRoles.length === 0) return
    setIsLoading(true)
    const profile: UserProfile = { skills, yearsExperience, desiredRoles, salaryMin }
    router.push(`/jobs?profile=${encodeURIComponent(JSON.stringify(profile))}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* スキル選択 */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          スキル・技術 <span className="text-red-500">*</span>
          {skills.length > 0 && (
            <span className="ml-2 text-blue-600 font-normal">（{skills.length}件選択中）</span>
          )}
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {SKILL_OPTIONS.map((skill) => {
            const checked = skills.includes(skill)
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  checked
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {checked && <span className="mr-1">✓</span>}
                {skill}
              </button>
            )
          })}
        </div>
        {/* カスタムスキル追加 */}
        <div className="flex gap-2">
          <input
            type="text"
            value={customSkillInput}
            onChange={(e) => setCustomSkillInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomSkill() } }}
            placeholder="その他のスキルを追加..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={addCustomSkill}
            className="px-4 py-2 bg-gray-100 text-gray-800 font-medium rounded-lg text-sm hover:bg-gray-200"
          >
            追加
          </button>
        </div>
        {/* カスタム追加分の表示 */}
        {skills.filter((s) => !SKILL_OPTIONS.includes(s)).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {skills.filter((s) => !SKILL_OPTIONS.includes(s)).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium"
              >
                {skill}
                <button type="button" onClick={() => toggleSkill(skill)} className="hover:text-blue-200 font-bold">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 経験年数 */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1">
          経験年数: <span className="font-bold text-blue-600">{yearsExperience}年</span>
        </label>
        <input
          type="range"
          min={0}
          max={20}
          value={yearsExperience}
          onChange={(e) => setYearsExperience(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>0年</span>
          <span>20年以上</span>
        </div>
      </div>

      {/* 希望職種 */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          希望職種 <span className="text-red-500">*</span>
          {desiredRoles.length > 0 && (
            <span className="ml-2 text-blue-600 font-normal">（{desiredRoles.length}件選択中）</span>
          )}
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {ROLE_OPTIONS.map((role) => {
            const checked = desiredRoles.includes(role)
            return (
              <button
                key={role}
                type="button"
                onClick={() => toggleRole(role)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  checked
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {checked && <span className="mr-1">✓</span>}
                {role}
              </button>
            )
          })}
        </div>
        {/* カスタム職種追加 */}
        <div className="flex gap-2">
          <input
            type="text"
            value={customRoleInput}
            onChange={(e) => setCustomRoleInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomRole() } }}
            placeholder="その他の職種を追加..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={addCustomRole}
            className="px-4 py-2 bg-gray-100 text-gray-800 font-medium rounded-lg text-sm hover:bg-gray-200"
          >
            追加
          </button>
        </div>
        {desiredRoles.filter((r) => !ROLE_OPTIONS.includes(r)).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {desiredRoles.filter((r) => !ROLE_OPTIONS.includes(r)).map((role) => (
              <span key={role} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium">
                {role}
                <button type="button" onClick={() => toggleRole(role)} className="hover:text-blue-200 font-bold">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 希望年収 */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1">
          希望年収（任意）
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={salaryMin ?? ""}
            onChange={(e) => setSalaryMin(e.target.value ? Number(e.target.value) : undefined)}
            placeholder="600"
            min={300}
            max={2000}
            step={50}
            className="w-32 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700 font-medium">万円以上</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || skills.length === 0 || desiredRoles.length === 0}
        className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-base hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "検索中..." : "フルリモート求人を検索する"}
      </button>
    </form>
  )
}
