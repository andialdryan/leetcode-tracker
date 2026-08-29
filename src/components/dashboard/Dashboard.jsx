import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSupabaseData } from '../../hooks/useSupabase'
import Navbar from '../common/Navbar'
import Stats from './Stats'
import DueToday from './DueToday'
import AddProblemForm from './AddProblemForm'
import ProblemList from './ProblemList'
import ReviewModal from '../modals/ReviewModal'
import EditModal from '../modals/EditModal'

export default function Dashboard() {
  const { user } = useAuth()
  const {
    problems,
    profile,
    loading,
    fetchProblems,
    fetchProfile,
    addProblem,
    updateProblem,
    deleteProblem,
    submitReview,
    updateStreak
  } = useSupabaseData(user)

  const [reviewModalProblem, setReviewModalProblem] = useState(null)
  const [editModalProblem, setEditModalProblem] = useState(null)
  const [alert, setAlert] = useState(null)

  // Load data saat component mount
  useEffect(() => {
    if (user) {
      fetchProblems()
      fetchProfile()
    }
  }, [user])

  // Auto-hide alert setelah 3 detik
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  const showAlert = (message, type = 'success') => {
    setAlert({ message, type })
  }

  // Handle tambah soal baru
  const handleAddProblem = async (problemData) => {
    try {
      await addProblem(problemData)
      await updateStreak()
      await fetchProblems()
      await fetchProfile()
      showAlert('Soal berhasil ditambahkan! 🎉')
    } catch (err) {
      showAlert(err.message || 'Gagal menambahkan soal', 'error')
    }
  }

  // Handle review selesai
  const handleReviewSubmit = async (problemId, newStatus) => {
    try {
      await submitReview(problemId, newStatus)
      await fetchProblems()
      setReviewModalProblem(null)
      showAlert('Review berhasil disimpan! ✅')
    } catch (err) {
      showAlert(err.message || 'Gagal menyimpan review', 'error')
    }
  }

  // Handle edit soal
  const handleEditSubmit = async (problemId, updatedData) => {
    try {
      await updateProblem(problemId, updatedData)
      await fetchProblems()
      setEditModalProblem(null)
      showAlert('Soal berhasil diupdate! ✏️')
    } catch (err) {
      showAlert(err.message || 'Gagal mengupdate soal', 'error')
    }
  }

  // Handle delete soal
  const handleDelete = async (problemId) => {
    if (!window.confirm('Yakin ingin menghapus soal ini?')) return
    try {
      await deleteProblem(problemId)
      await fetchProblems()
      showAlert('Soal berhasil dihapus! 🗑️')
    } catch (err) {
      showAlert(err.message || 'Gagal menghapus soal', 'error')
    }
  }

  // Hitung statistik
  const today = new Date().toISOString().split('T')[0]
  const totalProblems = problems.length
  const pendingProblems = problems.filter(p => !p.is_completed).length
  const streak = profile?.streak || 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-gray-500">
          Loading...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Toast Alert */}
        {alert && (
          <div className={`mb-4 px-4 py-3 rounded-md text-sm ${
            alert.type === 'error'
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-green-50 border border-green-200 text-green-700'
          }`}>
            {alert.message}
          </div>
        )}

        {/* Statistik */}
        <Stats streak={streak} total={totalProblems} pending={pendingProblems} />

        {/* Due Today */}
        <DueToday
          problems={problems}
          onReview={(problem) => setReviewModalProblem(problem)}
        />

        {/* Form Tambah Soal (Collapsible) */}
        <AddProblemForm onSubmit={handleAddProblem} />

        {/* Daftar Semua Soal */}
        <ProblemList
          problems={problems}
          onEdit={(problem) => setEditModalProblem(problem)}
          onDelete={handleDelete}
        />
      </main>

      {/* Modal Review */}
      {reviewModalProblem && (
        <ReviewModal
          problem={reviewModalProblem}
          onSubmit={handleReviewSubmit}
          onClose={() => setReviewModalProblem(null)}
        />
      )}

      {/* Modal Edit */}
      {editModalProblem && (
        <EditModal
          problem={editModalProblem}
          onSubmit={handleEditSubmit}
          onClose={() => setEditModalProblem(null)}
        />
      )}
    </div>
  )
}
