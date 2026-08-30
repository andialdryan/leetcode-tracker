import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

// ============================================
// REVIEW INTERVALS (Jadwal Spaced Repetition)
// ============================================
// Format: array of intervals (dalam hari)
// '1-day' khusus untuk review 24 jam pertama (viewed-solution/couldnt-solve)
const REVIEW_INTERVALS = {
  'self-solved': [3, 7, 14, 30],
  'hints': [3, 7, 14, 30],
  'viewed-solution': [1, 1, 3, 7, 14, 30],
  'couldnt-solve': [1, 1, 3, 7, 14, 30]
}

// ============================================
// HELPER: Get tanggal HARI INI dalam waktu LOKAL (bukan UTC)
// ============================================
// PENTING: Jangan pakai new Date().toISOString() karena itu berbasis UTC.
// Untuk user di WIB (UTC+7), toISOString bisa menggeser tanggal ke hari
// sebelumnya. Fungsi ini menghasilkan "YYYY-MM-DD" berdasarkan waktu lokal.
export function getToday() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// ============================================
// HELPER: Hitung tanggal berdasarkan interval
// ============================================
// Bekerja murni pada komponen tanggal (year/month/day) tanpa konversi UTC,
// sehingga tidak terpengaruh timezone.
function addDays(dateStr, days) {
  const [year, month, day] = dateStr.split('-').map(Number)
  // Buat date memakai konstruktor lokal (bukan string parsing yang bisa jadi UTC)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// ============================================
// HELPER: Buat review_history untuk soal baru
// ============================================
// Format review_history:
// [
//   { interval: 1, scheduledDate: "2026-08-28", completedDate: null, status: null },
//   { interval: 3, scheduledDate: null, completedDate: null, status: null },
//   ...
// ]
// - interval: jumlah hari dari review sebelumnya
// - scheduledDate: tanggal terjadwal (null jika belum dijadwalkan)
// - completedDate: tanggal selesai review (null jika belum)
// - status: hasil review (null jika belum)
function buildReviewHistory(solveStatus, startDate) {
  const intervals = REVIEW_INTERVALS[solveStatus]
  const history = []

  // Review pertama sudah punya scheduledDate
  history.push({
    interval: intervals[0],
    scheduledDate: addDays(startDate, intervals[0]),
    completedDate: null,
    status: null
  })

  // Review selanjutnya belum terjadwal
  for (let i = 1; i < intervals.length; i++) {
    history.push({
      interval: intervals[i],
      scheduledDate: null,
      completedDate: null,
      status: null
    })
  }

  return history
}

// ============================================
// HELPER: Get progress display untuk UI
// ============================================
// Returns array of { label, style } dimana:
// - style: 'completed' | 'current' | 'upcoming'
export function getProgressDisplay(problem) {
  const { review_history, current_review_index } = problem
  if (!review_history || review_history.length === 0) return []

  return review_history.map((review, idx) => {
    let style = 'upcoming'
    if (review.completedDate) {
      style = 'completed'
    } else if (idx === current_review_index) {
      style = 'current'
    }

    return {
      label: String(review.interval),
      style
    }
  })
}

// ============================================
// HELPER: Get label jadwal review untuk UI
// ============================================
// Menghasilkan teks seperti:
// - "✅ Selesai"          (soal sudah completed)
// - "Review hari ini"     (next_review_date == hari ini)
// - "Review besok"        (1 hari lagi)
// - "Review 3 hari lagi"  (n hari lagi)
// - "Terlewat X hari"     (next_review_date sudah lewat)
// Returns { text, style } dimana style: 'completed' | 'today' | 'overdue' | 'upcoming'
export function getReviewLabel(problem) {
  if (problem.is_completed) {
    return { text: '✅ Selesai', style: 'completed' }
  }

  if (!problem.next_review_date) {
    return { text: '-', style: 'upcoming' }
  }

  // Hitung selisih hari (berbasis tanggal LOKAL, bukan UTC)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const [ty, tm, td] = problem.next_review_date.split('-').map(Number)
  const target = new Date(ty, tm - 1, td)

  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    return { text: `Terlewat ${Math.abs(diffDays)} hari`, style: 'overdue' }
  }
  if (diffDays === 0) {
    return { text: 'Review hari ini', style: 'today' }
  }
  if (diffDays === 1) {
    return { text: 'Review besok', style: 'upcoming' }
  }
  return { text: `Review ${diffDays} hari lagi`, style: 'upcoming' }
}

// ============================================
// MAIN HOOK
// ============================================
export function useSupabaseData(user) {
  const [problems, setProblems] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const userId = user?.id

  // ------------------------------------------
  // FETCH: Get semua problems milik user
  // ------------------------------------------
  const fetchProblems = useCallback(async () => {
    if (!userId) return
    setLoading(true)

    const { data, error } = await supabase
      .from('problems')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('fetchProblems error:', error)
      throw error
    }

    setProblems(data || [])
    setLoading(false)
  }, [userId])

  // ------------------------------------------
  // FETCH: Get profile user (termasuk streak)
  // ------------------------------------------
  const fetchProfile = useCallback(async () => {
    if (!userId) return

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = row not found (profile belum dibuat)
      console.error('fetchProfile error:', error)
    }

    setProfile(data || { streak: 0, last_active_date: null })
  }, [userId])

  // ------------------------------------------
  // ADD: Tambah problem baru
  // ------------------------------------------
  const addProblem = useCallback(async (formData) => {
    if (!userId) throw new Error('User not authenticated')

    const { name, difficulty, topic, note, solveStatus } = formData
    const today = getToday()

    // Buat review history berdasarkan solve status
    const reviewHistory = buildReviewHistory(solveStatus, today)

    // Next review date = scheduledDate review pertama
    const nextReviewDate = reviewHistory[0].scheduledDate

    const { data, error } = await supabase
      .from('problems')
      .insert([{
        user_id: userId,
        name: name.trim(),
        difficulty,
        topic: topic.trim() || null,
        note: note.trim() || null,
        date_added: today,
        initial_solve_status: solveStatus,
        review_history: reviewHistory,
        current_review_index: 0,
        next_review_date: nextReviewDate,
        is_completed: false
      }])
      .select()

    if (error) {
      console.error('addProblem error:', error)
      throw error
    }

    return data
  }, [userId])

  // ------------------------------------------
  // UPDATE: Edit problem (difficulty, topic, note, solve status)
  // ------------------------------------------
  const updateProblem = useCallback(async (problemId, updatedData) => {
    if (!userId) throw new Error('User not authenticated')

    const { difficulty, topic, note, initial_solve_status } = updatedData

    // Cek apakah solve status berubah
    const existingProblem = problems.find(p => p.id === problemId)
    let extraFields = {}

    if (existingProblem && initial_solve_status !== existingProblem.initial_solve_status) {
      // Status berubah → reset jadwal review dari awal
      const today = getToday()
      const newReviewHistory = buildReviewHistory(initial_solve_status, today)

      extraFields = {
        review_history: newReviewHistory,
        current_review_index: 0,
        next_review_date: newReviewHistory[0].scheduledDate,
        is_completed: false
      }
    }

    const { data, error } = await supabase
      .from('problems')
      .update({
        difficulty,
        topic: topic.trim() || null,
        note: note.trim() || null,
        initial_solve_status,
        ...extraFields
      })
      .eq('id', problemId)
      .eq('user_id', userId)
      .select()

    if (error) {
      console.error('updateProblem error:', error)
      throw error
    }

    return data
  }, [userId, problems])

  // ------------------------------------------
  // DELETE: Hapus problem
  // ------------------------------------------
  const deleteProblem = useCallback(async (problemId) => {
    if (!userId) throw new Error('User not authenticated')

    const { error } = await supabase
      .from('problems')
      .delete()
      .eq('id', problemId)
      .eq('user_id', userId)

    if (error) {
      console.error('deleteProblem error:', error)
      throw error
    }
  }, [userId])

  // ------------------------------------------
  // REVIEW: Submit review dan update jadwal
  // ------------------------------------------
  // Logika:
  // - Jika status baru = viewed-solution/couldnt-solve → RESET ke awal
  // - Jika status baru = self-solved/hints → LANJUT ke review berikutnya
  const submitReview = useCallback(async (problemId, newStatus) => {
    if (!userId) throw new Error('User not authenticated')

    const problem = problems.find(p => p.id === problemId)
    if (!problem) throw new Error('Problem not found')

    const today = getToday()
    let updatedReviewHistory = [...problem.review_history]
    let newIndex = problem.current_review_index
    let newNextDate = null
    let isCompleted = false

    if (newStatus === 'viewed-solution' || newStatus === 'couldnt-solve') {
      // RESET: Buat jadwal baru dari awal berdasarkan status "gagal"
      // Tandai review saat ini sebagai selesai (dengan status gagal)
      updatedReviewHistory[newIndex] = {
        ...updatedReviewHistory[newIndex],
        completedDate: today,
        status: newStatus
      }

      // Reset: buat review history baru dari awal
      const newReviewHistory = buildReviewHistory(newStatus, today)
      updatedReviewHistory = newReviewHistory
      newIndex = 0
      newNextDate = newReviewHistory[0].scheduledDate

    } else {
      // LANJUT: Tandai review saat ini sebagai selesai
      updatedReviewHistory[newIndex] = {
        ...updatedReviewHistory[newIndex],
        completedDate: today,
        status: newStatus
      }

      // Pindah ke review berikutnya
      const nextIndex = newIndex + 1

      if (nextIndex >= updatedReviewHistory.length) {
        // Semua review selesai!
        isCompleted = true
        newIndex = nextIndex - 1
        newNextDate = null
      } else {
        // Jadwalkan review berikutnya dari hari ini
        newIndex = nextIndex
        newNextDate = addDays(today, updatedReviewHistory[nextIndex].interval)
        updatedReviewHistory[nextIndex] = {
          ...updatedReviewHistory[nextIndex],
          scheduledDate: newNextDate
        }
      }
    }

    const { data, error } = await supabase
      .from('problems')
      .update({
        review_history: updatedReviewHistory,
        current_review_index: newIndex,
        next_review_date: newNextDate,
        is_completed: isCompleted
      })
      .eq('id', problemId)
      .eq('user_id', userId)
      .select()

    if (error) {
      console.error('submitReview error:', error)
      throw error
    }

    return data
  }, [userId, problems])

  // ------------------------------------------
  // STREAK: Update streak di profiles
  // ------------------------------------------
  // Dipanggil saat user menambah soal baru
  const updateStreak = useCallback(async () => {
    if (!userId) return

    const today = getToday()

    // Fetch profile terbaru
    const { data: currentProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('streak, last_active_date')
      .eq('id', userId)
      .single()

    if (fetchError) {
      console.error('fetchProfile for streak error:', fetchError)
      return
    }

    const lastActiveDate = currentProfile?.last_active_date
    let newStreak = currentProfile?.streak || 0

    if (lastActiveDate === today) {
      // Sudah aktif hari ini, tidak perlu update
      return
    }

    // Hitung streak baru (yesterday berbasis tanggal lokal)
    const yesterdayStr = addDays(today, -1)

    if (lastActiveDate === yesterdayStr) {
      // Hari kemarin aktif → lanjut streak
      newStreak += 1
    } else {
      // Streak terputus → reset ke 1
      newStreak = 1
    }

    // Update profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        streak: newStreak,
        last_active_date: today,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)

    if (updateError) {
      console.error('updateStreak error:', updateError)
    }
  }, [userId])

  return {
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
  }
}
