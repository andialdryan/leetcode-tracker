import { getProgressDisplay } from '../../hooks/useSupabase'

/**
 * ProblemCard - Menampilkan satu soal di section DUE TODAY
 * Props:
 * - problem: object data soal
 * - type: 'priority' | 'normal' (menentukan warna background)
 * - onReview: callback saat klik tombol review
 */
export default function ProblemCard({ problem, type, onReview }) {
  const bgClass = type === 'priority' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'
  const difficultyColor = {
    'Easy': 'text-green-600 bg-green-100',
    'Medium': 'text-yellow-600 bg-yellow-100',
    'Hard': 'text-red-600 bg-red-100'
  }

  const progress = getProgressDisplay(problem)

  return (
    <div className={`${bgClass} border rounded-lg p-4 mb-3`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          {/* Nama soal dan difficulty */}
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-800 truncate">{problem.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor[problem.difficulty]}`}>
              {problem.difficulty}
            </span>
          </div>

          {/* Topic */}
          {problem.topic && (
            <p className="text-sm text-gray-500 mb-2">📂 {problem.topic}</p>
          )}

          {/* Progress bar */}
          <div className="flex items-center gap-1 text-sm font-mono">
            {progress.map((item, idx) => (
              <span key={idx}>
                {idx > 0 && <span className="text-gray-400">/</span>}
                <span className={
                  item.style === 'completed' ? 'line-through text-gray-400' :
                  item.style === 'current' ? 'font-bold text-blue-600' :
                  'text-gray-500'
                }>
                  {item.label}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Tombol Review */}
        <button
          onClick={() => onReview(problem)}
          className="flex-shrink-0 bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-2 rounded-md transition-colors whitespace-nowrap"
        >
          ✅ Selesai Review
        </button>
      </div>
    </div>
  )
}
