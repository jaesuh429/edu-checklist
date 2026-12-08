"use client";

export const PREP_ITEMS = [
  { key: "claude_paid", label: "클로드 유료결제", shortLabel: "클로드 결제" },
  {
    key: "claude_app_installed",
    label: "윈도우용 클로드앱설치",
    shortLabel: "윈도우 앱",
  },
  { key: "github_joined", label: "GitHub회원가입", shortLabel: "GitHub" },
  { key: "vercel_joined", label: "Vercel회원가입", shortLabel: "Vercel" },
];

export default function SummaryCards({ participants }) {
  const total = participants.length;
  const attendingCount = participants.filter((p) => p.attendance === "참석").length;
  const pendingCount = participants.filter((p) => p.attendance === "미정").length;
  const absentCount = participants.filter((p) => p.attendance === "불참").length;

  const prepStats = PREP_ITEMS.map((item) => {
    const doneCount = participants.filter((p) => Boolean(p[item.key])).length;
    const ratio = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    return {
      ...item,
      doneCount,
      ratio,
    };
  });

  const attendanceRatio = total > 0 ? Math.round((attendingCount / total) * 100) : 0;

  return (
    <section aria-label="전체 요약" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {/* 참석 인원 요약 카드 */}
      <div className="col-span-2 lg:col-span-1 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-indigo-600">참석 인원</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
            {attendanceRatio}%
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {attendingCount}
          </span>
          <span className="text-sm font-medium text-slate-500">/ {total}명</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${attendanceRatio}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          미정 {pendingCount} · 불참 {absentCount}
        </p>
      </div>

      {/* 4가지 사전 준비사항 완료 인원수 카드 */}
      {prepStats.map((stat) => (
        <div
          key={stat.key}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="truncate text-xs font-semibold text-slate-600" title={stat.label}>
              {stat.label}
            </span>
            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
              {stat.ratio}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {stat.doneCount}
            </span>
            <span className="text-sm font-medium text-slate-500">/ {total}명</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stat.ratio}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            미완료 {total - stat.doneCount}명
          </p>
        </div>
      ))}
    </section>
  );
}
