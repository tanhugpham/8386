"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const weekdayLabels = [
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
  "Chủ nhật",
];

type ResultItem = {
  date: string;
  weekday: string;
  province: string;
  special: string;
  de: string;
  prize1: string;
  prize2: string[];
  prize3: string[];
  prize4: string[];
  prize5: string[];
  prize6: string[];
  prize7: string[];
};

type ResultsResponse = {
  weekday: string;
  province: string;
  total: number;
  results: ResultItem[];
};

type NumberItem = {
  number: string;
  count?: number;
  score?: number;
  gan_days?: number;
  freq_recent?: number;
  weekday_freq?: number;
  momentum?: number;
};

type WeekdayStats = {
  weekday: string;
  province: string;
  top: NumberItem[];
};

type SpecialItem = {
  number: string;
  count: number;
};

type PredictResult = {
  weekday: string;
  province: string;
  top: NumberItem[];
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

export default function WeekdayDetailPage() {
  const params = useParams();
  const weekday = Number(params.weekday);

  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [topLoto, setTopLoto] = useState<WeekdayStats | null>(null);
  const [topDe, setTopDe] = useState<SpecialItem[]>([]);
  const [predict, setPredict] = useState<PredictResult | null>(null);
  const [loading, setLoading] = useState(true);

  const validWeekday = Number.isInteger(weekday) && weekday >= 0 && weekday <= 6;

  useEffect(() => {
    if (!validWeekday) return;
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekday]);

  async function loadData() {
    setLoading(true);

    const [resultData, lotoData, deData, predictData] = await Promise.all([
      safeFetch<ResultsResponse>(
        `${API}/results/by-weekday?weekday=${weekday}&limit=800`
      ),
      safeFetch<WeekdayStats>(
        `${API}/stats/by-weekday?weekday=${weekday}&limit=10`
      ),
      safeFetch<SpecialItem[]>(
        `${API}/stats/special?weekday=${weekday}&limit=10`
      ),
      safeFetch<PredictResult>(
        `${API}/predict/top?weekday=${weekday}&days=60&limit=10`
      ),
    ]);

    if (resultData) setResults(resultData);
    if (lotoData) setTopLoto(lotoData);
    if (deData) setTopDe(deData);
    if (predictData) setPredict(predictData);

    setLoading(false);
  }

  const suggestion = useMemo(() => {
    const lotoNumbers = new Set((topLoto?.top || []).map((x) => x.number));
    const aiNumbers = new Set((predict?.top || []).map((x) => x.number));

    const overlap = [...lotoNumbers].filter((number) => aiNumbers.has(number));

    return {
      overlap,
      bachThu: predict?.top?.[0]?.number,
      songThu: predict?.top?.slice(0, 2).map((x) => x.number) || [],
      topDe: topDe.slice(0, 2).map((x) => x.number),
    };
  }, [topLoto, predict, topDe]);

  if (!validWeekday) {
    return (
      <main className="min-h-screen p-6">
        <div className="max-w-3xl mx-auto glass-card p-6">
          <h1 className="text-2xl font-bold text-red-400">
            Thứ không hợp lệ
          </h1>
          <a href="/summary" className="text-indigo-400 inline-block mt-4">
            ← Quay lại
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <a
              href="/summary"
              className="text-indigo-400 hover:text-indigo-300 font-medium"
            >
              ← Về chọn thứ
            </a>

            <h1 className="text-4xl md:text-5xl font-bold gradient-text mt-3">
              Kết quả {results?.weekday || weekdayLabels[weekday]}
            </h1>

            <p className="text-slate-400 mt-2">
              Tỉnh quy ước:{" "}
              <span className="text-slate-200 font-semibold">
                {results?.province || "..."}
              </span>{" "}
              · Tổng{" "}
              <span className="text-slate-200 font-semibold">
                {results?.total || 0}
              </span>{" "}
              kỳ
            </p>
          </div>

          <div className="glass-card px-5 py-4">
            <div className="text-xs text-slate-500">Đang xem</div>
            <div className="text-2xl font-bold text-slate-100">
              {weekdayLabels[weekday]}
            </div>
          </div>
        </header>

        {loading && (
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-400 pulse-glow" />
            <span className="text-slate-300">Đang tải dữ liệu...</span>
          </div>
        )}

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 glass-card p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-100">
                  Toàn bộ kết quả từ trước tới giờ
                </h2>
                <p className="text-sm text-slate-500">
                  Chữ nhỏ để dễ rà nhanh nhiều kỳ.
                </p>
              </div>

              <a
                href="/"
                className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Dashboard →
              </a>
            </div>

            <div className="space-y-3 max-h-[82vh] overflow-y-auto pr-2">
              {results?.results.map((item) => (
                <ResultCard key={item.date} item={item} />
              ))}
            </div>
          </div>

          <aside className="space-y-5">
            <Panel title="Gợi ý nhanh">
              <div className="space-y-3">
                <QuickSuggest
                  label="Bạch thủ lô"
                  value={suggestion.bachThu || "-"}
                  color="purple"
                />

                <QuickSuggest
                  label="Song thủ"
                  value={
                    suggestion.songThu.length
                      ? suggestion.songThu.join(" - ")
                      : "-"
                  }
                  color="red"
                />

                <QuickSuggest
                  label="Đề nên chú ý"
                  value={
                    suggestion.topDe.length ? suggestion.topDe.join(" - ") : "-"
                  }
                  color="blue"
                />

                <QuickSuggest
                  label="Trùng top lô + AI"
                  value={
                    suggestion.overlap.length
                      ? suggestion.overlap.join(" - ")
                      : "Chưa có"
                  }
                  color="green"
                />
              </div>
            </Panel>

            <Panel title="Top lô theo thứ">
              <NumberGrid
                items={topLoto?.top || []}
                subKey="count"
                suffix="lần"
                color="red"
              />
            </Panel>

            <Panel title="Top đề đặc biệt">
              <NumberGrid
                items={topDe}
                subKey="count"
                suffix="lần"
                color="blue"
              />
            </Panel>

            <Panel title="Gợi ý AI">
              <NumberGrid
                items={predict?.top || []}
                subKey="score"
                suffix="điểm"
                color="purple"
              />
            </Panel>

            <Panel title="Nhận xét">
              <p className="text-sm text-slate-500 leading-6">
                Ưu tiên số vừa nằm trong <strong>Top lô theo thứ</strong>, vừa
                nằm trong <strong>Gợi ý AI</strong>. Nhóm này có tần suất lịch
                sử tốt và điểm tổng hợp cao hơn.
              </p>
            </Panel>
          </aside>
        </section>
      </div>
    </main>
  );
}

function ResultCard({ item }: { item: ResultItem }) {
  return (
    <article className="border border-slate-700/50 rounded-xl p-3 bg-slate-900/30 text-xs hover:bg-slate-800/40 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-bold text-slate-100 text-sm">{item.date}</div>
          <div className="text-[11px] text-slate-500">
            {item.weekday} · {item.province}
          </div>
        </div>

        <div className="flex gap-2">
          <Badge label="ĐB" value={item.special} color="red" />
          <Badge label="Đề" value={item.de} color="blue" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Prize label="G1" value={item.prize1} />
        <Prize label="G2" value={formatPrize(item.prize2)} />
        <Prize label="G3" value={formatPrize(item.prize3)} />
        <Prize label="G4" value={formatPrize(item.prize4)} />
        <Prize label="G5" value={formatPrize(item.prize5)} />
        <Prize label="G6" value={formatPrize(item.prize6)} />
        <Prize label="G7" value={formatPrize(item.prize7)} blue />
      </div>
    </article>
  );
}

function Badge({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "red" | "blue";
}) {
  const cls = color === "red" ? "text-red-400" : "text-sky-400";

  return (
    <div className="bg-slate-800/60 rounded-lg px-3 py-2 text-center border border-slate-700/50">
      <div className="text-[10px] text-slate-500">{label}</div>
      <div className={`font-bold font-mono text-lg ${cls}`}>{value}</div>
    </div>
  );
}

function Prize({
  label,
  value,
  blue,
}: {
  label: string;
  value: string;
  blue?: boolean;
}) {
  return (
    <div className="bg-slate-800/40 rounded-lg p-2 border border-slate-700/40">
      <div className="text-[10px] text-slate-500 mb-1">{label}</div>
      <div
        className={`font-mono break-words leading-5 ${
          blue ? "text-sky-400 font-bold" : "text-slate-300"
        }`}
      >
        {value || "-"}
      </div>
    </div>
  );
}

function formatPrize(value: unknown): string {
  if (!value) return "";
  if (Array.isArray(value)) return value.join(" - ");
  return String(value);
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-card p-5">
      <h2 className="text-lg font-bold text-slate-100 mb-3">{title}</h2>
      {children}
    </section>
  );
}

function NumberGrid({
  items,
  subKey,
  suffix,
  color,
}: {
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
    <div className="grid grid-cols-2 gap-2">
      {items.length === 0 ? (
        <p className="text-xs text-slate-600">Chưa có dữ liệu.</p>
      ) : (
        items.map((item) => (
          <div
            key={`${subKey}-${item.number}`}
            className="number-badge p-3 text-center"
          >
            <div className={`text-3xl font-bold font-mono ${colorClass}`}>
              {item.number}
            </div>

            <div className="text-[10px] text-slate-500 mt-1">
              {String((item as Record<string, unknown>)[subKey] ?? "")}{" "}
              {suffix}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function QuickSuggest({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "red" | "blue" | "purple" | "green";
}) {
  const colorClass =
    color === "red"
      ? "text-red-400"
      : color === "blue"
      ? "text-sky-400"
      : color === "green"
      ? "text-emerald-400"
      : "text-purple-400";

  return (
    <div className="bg-slate-800/40 border border-slate-700/40 rounded-xl p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-2xl font-bold font-mono mt-1 ${colorClass}`}>
        {value}
      </div>
    </div>
  );
}