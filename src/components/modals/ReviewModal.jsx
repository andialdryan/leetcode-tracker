import { useState } from 'react'
import { getProgressDisplay } from '../../hooks/useSupabase'

/**
 * ReviewModal - Modal yang muncul saat user klik "Selesai Review"
 * Menampilkan info soal, progress bar, dan pilihan status baru
 */
export default function ReviewModal({ problem, onSubmit, onClose }) {
  const [newStatus, setNewStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const progress = getProgressDisplay(problem)

  const difficultyColor = {
    'Easy': 'text-green-600',
    'Medium': 'text-yellow-600',
    'Hard': 'text-red-600'
  }

  const solveStatusLabel = {
    'self-solved': '🟢 Self-solved',
    'hints': '🟡 With hints',
    'viewed-solution': '🟠 Viewed solution',
    'couldnt-solve': '🔴 Couldn\'t solve'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newStatus) {
      alert('Pilih status review!')
      return
    }
    setLoading(true)
    try {
      await onSubmit(problem.id, newStatus)
    } catch (err) {
      // Error handled by parent
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">✅ Review Soal</h2>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {/* Info Soal */}
          <div className="bg-gray-50 rounded-md p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-800">{problem.name}</span>
              <span className={`text-sm font-medium ${difficultyColor[problem.difficulty]}`}>
                ({problem.difficulty})
              </span>
            </div>

            {problem.note && (
              <p className="text-sm text-gray-600 italic">📝 {problem.note}</p>
            )}

            {/* Progress Bar */}
            <div className="flex items-center gap-1 text-sm font-mono mt-2">
              <span className="text-gray-500 text-xs mr-1">Progress:</span>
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

            {/* Status Sebelumnya */}
            <div className="text-sm text-gray-600">
              Status sebelumnya: {solveStatusLabel[problem.initial_solve_status]}
            </div>
          </div>

          {/* Pilih Status Baru */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bagaimana review kali ini? <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {[
                { value: 'self-solved', label: '🟢 Self-solved (tanpa bantuan)' },
                { value: 'hints', label: '🟡 With hints (dengan bantuan)' },
                { value: 'viewed-solution', label: '🟠 Viewed solution (lihat solusi lagi)' },
                { value: 'couldnt-solve', label: '🔴 Couldn\'t solve (masih belum bisa)' }
              ].map(option => (
                <label key={option.value} className="flex items-center gap-2 cursor-pointer p-2 rounded-md hover:bg-gray-50">
                  <input
                    type="radio"
                    name="reviewStatus"
                    value={option.value}
                    checked={newStatus === option.value}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>

            {/* Info tentang efek pilihan */}
            {newStatus && (
              <div className="mt-2 text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded p-2">
                {(newStatus === 'viewed-solution' || newStatus === 'couldnt-solve')
                  ? '⚠️ Jadwal akan di-reset ke review 24 jam (besok).'
                  : '✅ Lanjut ke review berikutnya sesuai jadwal.'
                }
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || !newStatus}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Menyimpan...' : 'Simpan Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
