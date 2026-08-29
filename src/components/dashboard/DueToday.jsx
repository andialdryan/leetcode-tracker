import ProblemCard from './ProblemCard'

/**
 * DueToday - Menampilkan soal-soal yang harus direview hari ini
 * Dibagi menjadi 2 section:
 * 1. PRIORITAS (viewed-solution / couldnt-solve) - background merah
 * 2. REVIEW NORMAL (self-solved / hints) - background kuning
 */
export default function DueToday({ problems, onReview }) {
  const today = new Date().toISOString().split('T')[0]

  // Filter soal yang due hari ini dan belum completed
  const dueToday = problems.filter(p =>
    !p.is_completed && p.next_review_date === today
  )

  // Pisahkan prioritas (24 jam) dan normal
  const priorityProblems = dueToday.filter(p =>
    p.initial_solve_status === 'viewed-solution' || p.initial_solve_status === 'couldnt-solve'
  )
  const normalProblems = dueToday.filter(p =>
    p.initial_solve_status === 'self-solved' || p.initial_solve_status === 'hints'
  )

  // Jika tidak ada due today
  if (dueToday.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6 text-center">
        <p className="text-lg text-gray-600">✨ Tidak ada review hari ini. Santai dulu!</p>
      </div>
    )
  }

  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">📅 Due Today</h2>

      {/* Section Prioritas (Review 24 Jam) */}
      {priorityProblems.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-red-600 mb-2 flex items-center gap-1">
            🔴 Review 24 Jam ({priorityProblems.length})
          </h3>
          {priorityProblems.map(problem => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              type="priority"
              onReview={onReview}
            />
          ))}
        </div>
      )}

      {/* Section Review Normal */}
      {normalProblems.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-yellow-600 mb-2 flex items-center gap-1">
            🟡 Review Normal ({normalProblems.length})
          </h3>
          {normalProblems.map(problem => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              type="normal"
              onReview={onReview}
            />
          ))}
        </div>
      )}
    </div>
  )
}
