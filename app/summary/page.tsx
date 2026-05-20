"use client";

const weekdays = [
  { value: 0, label: "Thứ 2", province: "Hà Nội" },
  { value: 1, label: "Thứ 3", province: "Quảng Ninh" },
  { value: 2, label: "Thứ 4", province: "Bắc Ninh" },
  { value: 3, label: "Thứ 5", province: "Hải Phòng" },
  { value: 4, label: "Thứ 6", province: "Nam Định" },
  { value: 5, label: "Thứ 7", province: "Thái Bình" },
  { value: 6, label: "Chủ nhật", province: "Hải Dương" },
];

export default function SummaryPage() {
  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <a
            href="/"
            className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            ← Về dashboard chính
          </a>

          <h1 className="text-4xl md:text-5xl font-bold gradient-text mt-4">
            Chọn thứ để xem chi tiết
          </h1>

          <p className="text-slate-400 mt-3 text-lg">
            Xem toàn bộ kết quả XSMB của từng thứ, kèm phân tích và gợi ý số.
          </p>
        </div>

        {/* Weekday Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {weekdays.map((day) => (
            <a
              key={day.value}
              href={`/weekday/${day.value}`}
              className="glass-card glass-card-hover p-6 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                    {day.label}
                  </div>
                  <div className="text-slate-500 text-sm mt-1">
                    {day.province}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
                  <svg
                    className="w-5 h-5 text-indigo-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-xs text-slate-600 mt-3">
                Kết quả + phân tích + gợi ý →
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
