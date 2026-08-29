export default function Stats({ streak, total, pending }) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {/* Streak */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
        <div className="text-2xl mb-1">🔥</div>
        <div className="text-2xl font-bold text-yellow-500">{streak}</div>
        <div className="text-xs text-gray-500 mt-1">Streak</div>
      </div>

      {/* Total */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
        <div className="text-2xl mb-1">📊</div>
        <div className="text-2xl font-bold text-blue-600">{total}</div>
        <div className="text-xs text-gray-500 mt-1">Total</div>
      </div>

      {/* Pending */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
        <div className="text-2xl mb-1">📝</div>
        <div className="text-2xl font-bold text-orange-500">{pending}</div>
        <div className="text-xs text-gray-500 mt-1">Pending</div>
      </div>
    </div>
  )
}
