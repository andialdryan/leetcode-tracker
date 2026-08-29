import { useState, useMemo } from 'react'
import { getProgressDisplay } from '../../hooks/useSupabase'

/**
 * ProblemList - Daftar semua soal dengan search, filter, dan pagination
 */
export default function ProblemList({ problems, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all, pending, completed
  const [filterSolveStatus, setFilterSolveStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Filter dan search problems
  const filteredProblems = useMemo(() => {
    let result = [...problems]

    // Search by name
    if (search.trim()) {
      const searchLower = search.toLowerCase()
      result = result.filter(p => p.name.toLowerCase().includes(searchLower))
    }

    // Filter by completion status
    if (filterStatus === 'pending') {
      result = result.filter(p => !p.is_completed)
    } else if (filterStatus === 'completed') {
      result = result.filter(p => p.is_completed)
    }

    // Filter by solve status
    if (filterSolveStatus !== 'all') {
      result = result.filter(p => p.initial_solve_status === filterSolveStatus)
    }

    return result
  }, [problems, search, filterStatus, filterSolveStatus])

  // Pagination
  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage)
  const paginatedProblems = filteredProblems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset page saat filter berubah
  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value)
    setCurrentPage(1)
  }

  const difficultyColor = {
    'Easy': 'text-green-600 bg-green-100',
    'Medium': 'text-yellow-600 bg-yellow-100',
    'Hard': 'text-red-600 bg-red-100'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="font-bold text-gray-800">📋 Semua Soal ({filteredProblems.length})</h2>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 border-b border-gray-100 space-y-2 sm:space-y-0 sm:flex sm:gap-3">
        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
          placeholder="🔍 Cari nama soal..."
          className="w-full sm:flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Filter Status */}
        <select
          value={filterStatus}
          onChange={handleFilterChange(setFilterStatus)}
          className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Semua Status</option>
          <option value="pending">⏳ Pending</option>
          <option value="completed">✅ Completed</option>
        </select>

        {/* Filter Solve Status */}
        <select
          value={filterSolveStatus}
          onChange={handleFilterChange(setFilterSolveStatus)}
          className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Semua Solve</option>
          <option value="self-solved">Self-solved</option>
          <option value="hints">With hints</option>
          <option value="viewed-solution">Viewed solution</option>
          <option value="couldnt-solve">Couldn't solve</option>
        </select>
      </div>

      {/* Problem List */}
      <div className="divide-y divide-gray-100">
        {paginatedProblems.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            {problems.length === 0
              ? 'Belum ada soal. Tambahkan soal pertama di atas! ☝️'
              : 'Tidak ada soal yang cocok dengan filter.'
            }
          </div>
        ) : (
          paginatedProblems.map(problem => (
            <ProblemRow
              key={problem.id}
              problem={problem}
              difficultyColor={difficultyColor}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            Halaman {currentPage} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * ProblemRow - Satu baris soal di daftar
 */
function ProblemRow({ problem, difficultyColor, onEdit, onDelete }) {
  const progress = getProgressDisplay(problem)

  return (
    <div className="px-4 py-3 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          {/* Row 1: Name + Difficulty + Status */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-gray-800 truncate">{problem.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor[problem.difficulty]}`}>
              {problem.difficulty}
            </span>
            <span className={`text-xs ${problem.is_completed ? 'text-green-600' : 'text-orange-500'}`}>
              {problem.is_completed ? '✅' : '⏳'}
            </span>
          </div>

          {/* Row 2: Topic + Progress */}
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {problem.topic && (
              <span className="text-xs text-gray-500">📂 {problem.topic}</span>
            )}
            <div className="flex items-center gap-0.5 text-xs font-mono">
              {progress.map((item, idx) => (
                <span key={idx}>
                  {idx > 0 && <span className="text-gray-300">/</span>}
                  <span className={
                    item.style === 'completed' ? 'line-through text-gray-400' :
                    item.style === 'current' ? 'font-bold text-blue-600' :
                    'text-gray-400'
                  }>
                    {item.label}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(problem)}
            className="text-sm px-2 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(problem.id)}
            className="text-sm px-2 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}
