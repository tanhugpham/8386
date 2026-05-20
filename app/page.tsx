"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const weekdays = [
  { value: 0, label: "Thứ 2" },
  { value: 1, label: "Thứ 3" },
  { value: 2, label: "Thứ 4" },
  { value: 3, label: "Thứ 5" },
  { value: 4, label: "Thứ 6" },
  { value: 5, label: "Thứ 7" },
  { value: 6, label: "Chủ nhật" },
];

type NumberItem = {
  number: string;
  count?: number;
  score?: number;
  gan_days?: number;
  freq_recent?: number;
  weekday_freq?: number;
  momentum?: number;
};

type Latest = {
  date: string;
  weekday: string;
  province: string;
  special: string;
  special_last2: string;
};

type WeekdayStats = {
  weekday: string;
  province: string;
  top: NumberItem[];
};

type PredictResult = {
  weekday: string;
  province: string;
  top: NumberItem[];
};

type SpecialItem = {
  number: string;
  count: number;
};

type TodayCompare = {
  today: string;
  weekday: string;
  province: string;
  same_weekday: {
    label: string;
    date: string;
    special: string;
    de: string;
  }[];
  recent_days: {
    label: string;
    date: string;
    weekday: string;
    province: string;
    special: string;
    de: string;
  }[];
};

async function safeFetch<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API error ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("Fetch failed:", url, error);
    return null;
  }
}

export default function HomePage() {
  const [weekday, setWeekday] = useState(0);
  const [latest, setLatest] = useState<Latest | null>(null);
  const [loto, setLoto] = useState<WeekdayStats | null>(null);
  const [de, setDe] = useState<SpecialItem[]>([]);
  const [predict, setPredict] = useState<NumberItem[]>([]);
  const [todayCompare, setTodayCompare] = useState<TodayCompare | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadToday();
  }, []);

  useEffect(() => {
    loadAnalysis();
  }, [weekday]);

  async function loadToday() {
    setLoading(true);

    const latestData = await safeFetch<Latest>(`${API}/latest`);
    const compareData = await safeFetch<TodayCompare>(
      `${API}/compare/today?weeks=8&days=10`
    );

    if (latestData) setLatest(latestData);

    if (compareData) {
      setTodayCompare(compareData);

      const todayIndex = weekdays.findIndex(
        (item) => item.label === compareData.weekday
      );

      if (todayIndex >= 0) {
        setWeekday(todayIndex);
      }
    }

    setLoading(false);
  }

  async function loadAnalysis() {
    setLoading(true);

    const lotoData = await safeFetch<WeekdayStats>(
      `${API}/stats/by-weekday?weekday=${weekday}&limit=10`
    );

    const deData = await safeFetch<SpecialItem[]>(
      `${API}/stats/special?weekday=${weekday}&limit=10`
    );

    const predictData = await safeFetch<PredictResult>(
      `${API}/predict/top?weekday=${weekday}&days=60&limit=10`
    );

    if (lotoData) setLoto(lotoData);
    if (deData) setDe(deData);
    if (predictData) setPredict(predictData.top || []);

    setLoading(false);
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text">
              XSMB Dashboard
            </h1>

            <p className="text-slate-400 mt-2 text-lg">
              Phân tích lô đề theo ngày hiện tại, cùng thứ tuần trước và các
              ngày gần nhất.
            </p>

            <nav className="flex gap-4 mt-4">
              <a
                href="/summary"
                className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
              >
                Xem theo thứ →
              </a>
            </nav>
          </div>

          <select
            value={weekday}
            onChange={(e) => setWeekday(Number(e.target.value))}
            className="bg-slate-800/60 border border-slate-700 rounded-xl px-5 py-3 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            {weekdays.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </header>

        {loading && (
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-400 pulse-glow" />
            <span className="text-slate-300">Đang tải dữ liệu...</span>
          </div>
        )}

        <section className="glass-card p-6 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              Ngày hiện tại
            </h2>
            <p className="text-sm text-slate-500">
              Hôm nay chưa có kết quả realtime nên hệ thống so sánh với dữ liệu
              cũ.
            </p>
          </div>

          {todayCompare && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InfoCard title="Hôm nay" value={todayCompare.today} />
              <InfoCard title="Thứ" value={todayCompare.weekday} />
              <InfoCard title="Tỉnh quy ước" value={todayCompare.province} />
            </div>
          )}
        </section>

        <section className="glass-card p-6 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">
              Kết quả mới nhất
            </h2>
            <p className="text-sm text-slate-500">
              Kết quả XSMB mới nhất đang có trong dữ liệu.
            </p>
          </div>

          {latest ? (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <InfoCard title="Ngày" value={latest.date} />
              <InfoCard title="Thứ" value={latest.weekday} />
              <InfoCard title="Tỉnh" value={latest.province} />
              <InfoCard title="Đặc biệt" value={latest.special} color="red" />
              <InfoCard title="Đề" value={latest.special_last2} color="blue" />
            </div>
          ) : (
            <p className="text-slate-500">Chưa có dữ liệu.</p>
          )}
        </section>

        <section className="glass-card p-6 space-y-5">
          <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Đang phân tích:</span>
              <span className="font-medium">
                {loto?.weekday || weekdays[weekday].label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Tỉnh quy ước:</span>
              <span className="font-medium">{loto?.province || "..."}</span>
            </div>
          </div>

          <SummaryBlock
            title="Top lô theo thứ"
            items={loto?.top || []}
            subKey="count"
            suffix="lần"
            color="red"
          />

          <SummaryBlock
            title="Top đề đặc biệt theo thứ"
            items={de}
            subKey="count"
            suffix="lần"
            color="blue"
          />

          <SummaryBlock
            title="Gợi ý AI"
            items={predict}
            subKey="score"
            suffix="điểm"
            color="purple"
          />

          <div className="bg-slate-800/30 border border-slate-700/40 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-1">
              💡 Nhận xét
            </h3>

            <p className="text-xs text-slate-500 leading-5">
              Ưu tiên theo dõi các số xuất hiện đồng thời ở nhóm Top lô và Gợi
              ý AI. Số có điểm cao, tần suất tốt theo thứ, và gan tương đối lâu
              là nhóm đáng chú ý hơn.
            </p>
          </div>
        </section>

        {todayCompare && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ComparePanel
              title="So sánh cùng thứ các tuần trước"
              subtitle={`${todayCompare.today} · ${todayCompare.weekday} · ${todayCompare.province}`}
            >
              {todayCompare.same_weekday.map((item) => (
                <CompareRow
                  key={item.date}
                  label={item.label}
                  date={item.date}
                  special={item.special}
                  de={item.de}
                />
              ))}
            </ComparePanel>

            <ComparePanel
              title="So sánh hôm qua, hôm kia..."
              subtitle="Bỏ qua hôm nay vì chưa có kết quả realtime."
            >
              {todayCompare.recent_days.map((item) => (
                <CompareRow
                  key={item.date}
                  label={item.label}
                  date={`${item.date} · ${item.weekday}`}
                  special={item.special}
                  de={item.de}
                />
              ))}
            </ComparePanel>
          </section>
        )}
      </div>
    </main>
  );
}

function InfoCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color?: "red" | "blue";
}) {
  const colorClass =
    color === "red"
      ? "text-red-400"
      : color === "blue"
      ? "text-sky-400"
      : "text-slate-100";

  return (
    <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
      <div className="text-xs text-slate-500">{title}</div>
      <div className={`text-2xl font-bold font-mono mt-1 ${colorClass}`}>
        {value}
      </div>
    </div>
  );
}

function SummaryBlock({
  title,
  items,
  subKey,
  suffix,
  color,
}: {
  title: string;
  items: NumberItem[];
  subKey: string;
  suffix: string;
  color: "red" | "blue" | "purple";
}) {
  const colorClass =
    color === "red"
      ? "text-red-400"
      : color === "blue"
      ? "text-sky-400"
      : "text-purple-400";

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 mb-2">{title}</h3>

      {items.length === 0 ? (
        <p className="text-xs text-slate-600">Chưa có dữ liệu.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <div
              key={`${title}-${item.number}`}
              className="number-badge px-4 py-2 text-center min-w-[4.5rem]"
            >
              <div className={`text-xl font-bold font-mono ${colorClass}`}>
                {item.number}
              </div>

              <div className="text-[10px] text-slate-500 mt-0.5">
                {String((item as Record<string, unknown>)[subKey] ?? "")}{" "}
                {suffix}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ComparePanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-card p-6">
      <h3 className="text-lg font-bold text-slate-100">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 mb-4">{subtitle}</p>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function CompareRow({
  label,
  date,
  special,
  de,
}: {
  label: string;
  date: string;
  special: string;
  de: string;
}) {
  return (
    <div className="flex items-center justify-between bg-slate-900/40 rounded-lg px-3 py-2 text-sm border border-slate-800">
      <div>
        <div className="text-slate-300">{label}</div>
        <div className="text-xs text-slate-500">{date}</div>
      </div>

      <div className="flex gap-4 font-mono">
        <span className="text-red-400">{special}</span>
        <span className="text-sky-400">{de}</span>
      </div>
    </div>
  );
}