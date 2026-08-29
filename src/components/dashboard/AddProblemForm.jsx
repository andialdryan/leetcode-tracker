import { useState } from 'react'

/**
 * AddProblemForm - Form collapsible untuk menambah soal baru
 * Fields: name, difficulty, topic, note, solveStatus
 */
export default function AddProblemForm({ onSubmit }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    difficulty: 'Medium',
    topic: '',
    note: '',
    solveStatus: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      alert('Nama soal wajib diisi!')
      return
    }
    if (!formData.solveStatus) {
      alert('Solve status wajib dipilih!')
      return
    }

    setLoading(true)
    try {
      await onSubmit(formData)
      // Reset form setelah berhasil
      setFormData({ name: '', difficulty: 'Medium', topic: '', note: '', solveStatus: '' })
      setIsOpen(false)
    } catch (err) {
      // Error ditangani di parent
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
      {/* Toggle Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-gray-50 rounded-lg transition-colors"
      >
        <span className="font-semibold text-gray-800">➕ Tambah Soal Baru</span>
        <span className="text-gray-400 text-lg">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {/* Form (conditionally rendered) */}
      {isOpen && (
        <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4">
          {/* Nama Soal */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Nama Soal <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Two Sum, Valid Parentheses"
            />
          </div>

          {/* Difficulty */}
          <div>
            <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty <span className="text-red-500">*</span>
            </label>
            <select
              id="difficulty"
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
            <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
              Topik (opsional)
            </label>
            <input
              id="topic"
              name="topic"
              type="text"
              value={formData.topic}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Array, Dynamic Programming, Graph"
            />
          </div>

          {/* Catatan */}
          <div>
            <label htmlFor="note" className="block text-sm font-medium text-gray-700 mb-1">
              Catatan (opsional)
            </label>
            <textarea
              id="note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="Insight pribadi, trik yang dipelajari, dll."
            />
          </div>

          {/* Solve Status (Radio Buttons) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Solve Status <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {[
                { value: 'self-solved', label: '🟢 Self-solved (tanpa bantuan)' },
                { value: 'hints', label: '🟡 With hints (dengan bantuan)' },
                { value: 'viewed-solution', label: '🟠 Viewed solution (lihat solusi)' },
                { value: 'couldnt-solve', label: '🔴 Couldn\'t solve (gak bisa sama sekali)' }
              ].map(option => (
                <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="solveStatus"
                    value={option.value}
                    checked={formData.solveStatus === option.value}
                    onChange={handleChange}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Menyimpan...' : '💾 Simpan Soal'}
          </button>
        </form>
      )}
    </div>
  )
}
