"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { CheckIcon, RefreshIcon, SearchIcon, XIcon } from "./Icons";
import ParticipantRow from "./ParticipantRow";
import SummaryCards, { PREP_ITEMS } from "./SummaryCards";

const FILTER_OPTIONS = ["전체", "참석", "미정"];
const compareByName = (a, b) =>
  (a.name ?? "").localeCompare(b.name ?? "", "ko");

export default function ChecklistApp() {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("전체");
  const [editingId, setEditingId] = useState(null);
  const [savingKey, setSavingKey] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const fetchParticipants = useCallback(async ({ silent = false } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg("");

    const { data, error } = await supabase
      .from("edu_checklists")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      setErrorMsg(
        `데이터를 불러오지 못했습니다: ${error.message}`
      );
    } else {
      setParticipants([...(data || [])].sort(compareByName));
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  // 실시간 동기화 (Supabase Realtime이 활성화된 경우 자동 반영)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel("edu_checklists_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "edu_checklists" },
        (payload) => {
          if (payload.eventType === "UPDATE" && payload.new) {
            setParticipants((prev) =>
              prev
                .map((row) => (row.id === payload.new.id ? payload.new : row))
                .sort(compareByName)
            );
          } else if (payload.eventType === "INSERT" && payload.new) {
            setParticipants((prev) => {
              if (prev.some((row) => row.id === payload.new.id)) return prev;
              return [...prev, payload.new].sort(compareByName);
            });
          } else if (payload.eventType === "DELETE" && payload.old) {
            setParticipants((prev) =>
              prev.filter((row) => row.id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleToggleEdit = useCallback((id) => {
    setEditingId((prev) => (prev === id ? null : id));
  }, []);

  const handleUpdateField = useCallback(
    async (participant, field, nextValue) => {
      if (!supabase) return;

      const previousValue = participant[field];
      const currentSavingKey = `${participant.id}:${field}`;
      setSavingKey(currentSavingKey);

      // 낙관적 UI 반영
      setParticipants((prev) =>
        prev.map((row) =>
          row.id === participant.id ? { ...row, [field]: nextValue } : row
        )
      );

      const { data, error } = await supabase
        .from("edu_checklists")
        .update({ [field]: nextValue })
        .eq("id", participant.id)
        .select()
        .single();

      setSavingKey(null);

      if (error) {
        // 실패 시 원복
        setParticipants((prev) =>
          prev.map((row) =>
            row.id === participant.id ? { ...row, [field]: previousValue } : row
          )
        );
        showToast(`저장 실패: ${error.message}`, "error");
        return;
      }

      if (data) {
        setParticipants((prev) =>
          prev.map((row) => (row.id === data.id ? data : row))
        );
      }

      showToast(`${participant.name} · 저장되었습니다.`);
    },
    [showToast]
  );

  const filterCounts = useMemo(() => {
    return {
      전체: participants.length,
      참석: participants.filter((p) => p.attendance === "참석").length,
      미정: participants.filter((p) => p.attendance === "미정").length,
    };
  }, [participants]);

  const filteredParticipants = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const matchesFilter =
        attendanceFilter === "전체" || p.attendance === attendanceFilter;
      const matchesSearch =
        !keyword || p.name.toLowerCase().includes(keyword);
      return matchesFilter && matchesSearch;
    });
  }, [participants, attendanceFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* 상단 헤더 */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Claude Workshop Prep
              </span>
            </div>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              교육 참석 및 사전 준비 체크리스트
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              본인 이름을 누르거나 <span className="font-semibold text-slate-700">수정</span> 버튼을 눌러 참석 여부와 준비사항을 체크해 주세요.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchParticipants({ silent: true })}
            disabled={refreshing || !isSupabaseConfigured}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:text-sm"
          >
            <RefreshIcon
              className={`h-4 w-4 ${refreshing ? "animate-spin text-indigo-600" : ""}`}
            />
            <span className="hidden sm:inline">새로고침</span>
          </button>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-6xl space-y-5 px-4 sm:px-6">
        {/* Supabase 미설정 안내 */}
        {!isSupabaseConfigured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 shadow-sm">
            <h2 className="font-bold text-amber-950">
              Supabase 환경 변수 설정이 필요합니다
            </h2>
            <p className="mt-1 leading-relaxed text-amber-800">
              프로젝트 루트의 <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">.env.local</code> 파일에{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>과{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 입력한 뒤 개발 서버를 다시 실행해 주세요.
            </p>
          </div>
        )}

        {/* 상단 요약 카드 */}
        <SummaryCards participants={participants} />

        {/* 검색 및 필터 바 */}
        <section
          aria-label="참가자 검색 및 필터"
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          {/* 이름 검색창 */}
          <div className="relative flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="이름으로 검색..."
              aria-label="이름 검색"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 전체 / 참석 / 미정 필터 버튼 */}
          <div className="flex items-center gap-1.5">
            {FILTER_OPTIONS.map((filter) => {
              const active = attendanceFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setAttendanceFilter(filter)}
                  className={`flex-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {filter}{" "}
                  <span
                    className={`ml-0.5 text-xs ${
                      active ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {filterCounts[filter]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 에러 알림 */}
        {errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        {/* 참가자 체크리스트 목록 */}
        <section aria-label="참가자 목록">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
              참가자 명단을 불러오는 중입니다...
            </div>
          ) : filteredParticipants.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
              {participants.length === 0
                ? "등록된 참가자가 없습니다. Supabase에서 schema.sql을 실행했는지 확인해 주세요."
                : "검색 또는 필터 조건에 맞는 참가자가 없습니다."}
            </div>
          ) : (
            <div className="space-y-3 lg:space-y-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:shadow-sm">
              {/* 데스크탑 테이블 헤더 */}
              <div className="hidden border-b border-slate-200 bg-slate-50/80 px-5 py-3 text-xs font-semibold text-slate-500 lg:grid lg:grid-cols-[150px_190px_repeat(4,minmax(0,1fr))_88px] lg:items-center lg:gap-3">
                <div>참가자</div>
                <div className="text-center">참석여부</div>
                {PREP_ITEMS.map((item) => (
                  <div key={item.key} className="text-center">
                    {item.label}
                  </div>
                ))}
                <div className="text-right">관리</div>
              </div>

              {filteredParticipants.map((participant, idx) => (
                <ParticipantRow
                  key={participant.id}
                  participant={participant}
                  index={idx}
                  isEditing={editingId === participant.id}
                  savingKey={savingKey}
                  onToggleEdit={handleToggleEdit}
                  onUpdateField={handleUpdateField}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* 저장 완료/실패 짧은 알림 토스트 */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4"
        >
          <div
            className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg ${
              toast.type === "error"
                ? "bg-rose-600 text-white"
                : "bg-slate-900 text-white"
            }`}
          >
            {toast.type === "error" ? (
              <XIcon className="h-4 w-4 text-rose-200" />
            ) : (
              <CheckIcon className="h-4 w-4 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
