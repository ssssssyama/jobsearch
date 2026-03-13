import ProfileForm from "@/components/ProfileForm"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">AI転職エージェント</h1>
          <p className="text-sm text-gray-500 mt-2">
            フルリモート求人をAIが検索・ランキング
          </p>
        </div>
        <ProfileForm />
      </div>
    </main>
  )
}
