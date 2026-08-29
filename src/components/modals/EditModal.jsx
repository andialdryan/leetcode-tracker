import { useState } from 'react'

/**
 * EditModal - Modal untuk mengedit soal
 * Fields yang bisa diedit: note, solveStatus, topic, difficulty
 * Catatan: Mengubah solveStatus akan me-reset jadwal review dari awal
 */
export default function EditModal({ problem, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    note: problem.note || '',
    initial_solve_status: problem.initial_solve_status,
    topic: problem.topic || '',
    difficulty: problem.difficulty
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(problem.id, formData)
    } catch (err) {
      // Error handled by parent
    } finally {
      setLoading(false)
    }
  }

  // Cek apakah solve status berubah (akan trigger reset jadwal)
  const statusChanged = formData.initial_solve_status !== problem.initial_solve_status

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-800">✏️ Edit Soal</h2>
          <p className="text-sm text-gray-500 mt-1">{problem.name}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {/* Difficulty */}
          <div>
            <label htmlFor="edit-difficulty" className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              id="edit-difficulty"
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {/* Topik */}
          <div>
            <label htmlFor="edit-topic" className="block text-sm font-medium text-gray-700 mb-1">
              Topik
            </label>
            <input
              id="edit-topic"
              name="topic"
              type="text"
              value={formData.topic}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Array, DP, Graph"
            />
          </div>

          {/* Catatan */}
          <div>
            <label htmlFor="edit-note" className="block text-sm font-medium text-gray-700 mb-1">
              Catatan
            </label>
            <textarea
              id="edit-note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="Insight, trik, catatan pribadi..."
            />
          </div>

          {/* Solve Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Solve Status
            </label>
            <div className="space-y-2">
              {[
                { value: 'self-solved', label: '🟢 Self-solved' },
                { value: 'hints', label: '🟡 With hints' },
                { value: 'viewed-solution', label: '🟠 Viewed solution' },
                { value: 'couldnt-solve', label: '🔴 Couldn\'t solve' }
              ].map(option => (
                <label key={option.value} className="flex items-center gap-2 cursor-pointer p-2 rounded-md hover:bg-gray-50">
                  <input
                    type="radio"
                    name="initial_solve_status"
                    value={option.value}
                    checked={formData.initial_solve_status === option.value}
                    onChange={handleChange}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>

            {/* Warning jika status berubah */}
            {statusChanged && (
              <div className="mt-2 text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded p-2">
                ⚠️ Mengubah solve status akan me-reset jadwal review dari awal sesuai status baru.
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
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Menyimpan...' : '💾 Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
