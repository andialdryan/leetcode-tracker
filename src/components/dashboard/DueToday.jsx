import ProblemCard from './ProblemCard'
import { getToday } from '../../hooks/useSupabase'

/**
 * DueToday - Menampilkan soal-soal yang harus direview
 * Struktur:
 * 1. REVIEW HARI INI (due hari ini / terlewat), dibagi:
 *    - PRIORITAS (viewed-solution / couldnt-solve) - background merah
 *    - REVIEW NORMAL (self-solved / hints) - background kuning
 * 2. REVIEW SELANJUTNYA (upcoming) - soal dengan jadwal di masa depan,
 *    terurut dari yang paling dekat
 */
export default function DueToday({ problems, onReview }) {
  const today = getToday()

  // Soal yang perlu direview sekarang: due hari ini ATAU terlewat, belum completed
  const dueNow = problems.filter(p =>
    !p.is_completed && p.next_review_date && p.next_review_date <= today
  )

  // Soal upcoming: jadwal di masa depan, belum completed, terurut naik
  const upcoming = problems
    .filter(p => !p.is_completed && p.next_review_date && p.next_review_date > today)
    .sort((a, b) => a.next_review_date.localeCompare(b.next_review_date))

  // Pisahkan prioritas (24 jam) dan normal untuk yang due sekarang
  const priorityProblems = dueNow.filter(p =>
    p.initial_solve_status === 'viewed-solution' || p.initial_solve_status === 'couldnt-solve'
  )
  const normalProblems = dueNow.filter(p =>
    p.initial_solve_status === 'self-solved' || p.initial_solve_status === 'hints'
  )

  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">📅 Review</h2>

      {/* ===== REVIEW HARI INI ===== */}
      {dueNow.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4 text-center">
          <p className="text-gray-600">✨ Tidak ada review hari ini. Santai dulu!</p>
        </div>
      ) : (
        <div className="mb-4">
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
      )}

      {/* ===== REVIEW SELANJUTNYA (UPCOMING) ===== */}
      {upcoming.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-1">
            ⏭️ Review Selanjutnya ({upcoming.length})
          </h3>
          {upcoming.map(problem => {
            // Tentukan warna card berdasarkan tipe solve status
            const isPriority =
              problem.initial_solve_status === 'viewed-solution' ||
              problem.initial_solve_status === 'couldnt-solve'
            return (
              <ProblemCard
                key={problem.id}
                problem={problem}
                type={isPriority ? 'priority' : 'normal'}
                onReview={onReview}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
