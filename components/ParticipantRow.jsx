"use client";

import { CheckIcon, EditIcon, LockIcon, XIcon } from "./Icons";
import { PREP_ITEMS } from "./SummaryCards";

const ATTENDANCE_OPTIONS = ["미정", "참석", "불참"];

function getAttendanceBadgeStyle(status) {
  switch (status) {
    case "참석":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "불참":
      return "bg-rose-100 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function getAttendanceActiveBtnStyle(option) {
  switch (option) {
    case "참석":
      return "bg-indigo-600 text-white shadow-sm";
    case "불참":
      return "bg-rose-600 text-white shadow-sm";
    default:
      return "bg-amber-500 text-white shadow-sm";
  }
}

export default function ParticipantRow({
  participant,
  index,
  isEditing,
  savingKey,
  onToggleEdit,
  onUpdateField,
}) {
  const completedPrepCount = PREP_ITEMS.filter((item) =>
    Boolean(participant[item.key])
  ).length;

  const isFieldSaving = (field) => savingKey === `${participant.id}:${field}`;

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 lg:rounded-none lg:border-0 lg:border-b lg:border-slate-100 lg:last:border-b-0 ${
        isEditing
          ? "border-indigo-400 bg-indigo-50/40 ring-2 ring-indigo-500/20 lg:bg-indigo-50/50 lg:ring-0 lg:shadow-[inset_3px_0_0_0_#4f46e5]"
          : "border-slate-200 bg-white hover:bg-slate-50/70"
      }`}
    >
      <div className="p-4 lg:grid lg:grid-cols-[150px_190px_repeat(4,minmax(0,1fr))_88px] lg:items-center lg:gap-3 lg:px-5 lg:py-3.5">
        {/* 참가자 이름 및 모바일 상단 헤더 */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
              {index + 1}
            </span>
            <button
              type="button"
              onClick={() => onToggleEdit(participant.id)}
              className={`group flex items-center gap-1.5 truncate rounded-lg px-1.5 py-1 text-left text-base font-bold transition-colors lg:text-sm ${
                isEditing
                  ? "text-indigo-700"
                  : "text-slate-900 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
              title={
                isEditing
                  ? "클릭하여 수정 잠금"
                  : "본인 이름을 누르면 체크 상태를 수정할 수 있습니다"
              }
            >
              <span className="truncate">{participant.name}</span>
            </button>
          </div>

          {/* 모바일 전용: 상태 배지 + 수정/완료 버튼 */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            {!isEditing && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getAttendanceBadgeStyle(
                  participant.attendance
                )}`}
              >
                {participant.attendance}
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleEdit(participant.id)}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                isEditing
                  ? "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              {isEditing ? (
                <>
                  <LockIcon className="h-3.5 w-3.5" />
                  완료
                </>
              ) : (
                <>
                  <EditIcon className="h-3.5 w-3.5" />
                  수정
                </>
              )}
            </button>
          </div>
        </div>

        {/* 모바일 잠금 상태 안내 / 요약 */}
        {isEditing && (
          <p className="mt-1.5 text-xs font-medium text-indigo-600 lg:hidden">
            항목을 터치하면 즉시 저장됩니다.
          </p>
        )}

        {/* 참석 여부 (데스크탑 항상 표시, 모바일은 수정 모드에서만 선택기 표시) */}
        <div
          className={`${
            isEditing ? "mt-3 block" : "hidden lg:block"
          } lg:mt-0`}
        >
          <span className="mb-1.5 block text-xs font-semibold text-slate-500 lg:hidden">
            참석여부
          </span>
          {isEditing ? (
            <div
              role="group"
              aria-label={`${participant.name} 참석여부`}
              className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 shadow-sm lg:w-auto"
            >
              {ATTENDANCE_OPTIONS.map((option) => {
                const active = participant.attendance === option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isFieldSaving("attendance")}
                    onClick={() => {
                      if (!active) {
                        onUpdateField(participant, "attendance", option);
                      }
                    }}
                    className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all lg:flex-initial lg:px-2.5 lg:py-1 ${
                      active
                        ? getAttendanceActiveBtnStyle(option)
                        : "text-slate-600 hover:bg-slate-100"
                    } disabled:opacity-60`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex lg:justify-center">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getAttendanceBadgeStyle(
                  participant.attendance
                )}`}
              >
                {participant.attendance}
              </span>
            </div>
          )}
        </div>

        {/* 사전 준비사항 4개 항목 */}
        <div className="mt-3 grid grid-cols-2 gap-2 lg:contents lg:mt-0">
          {PREP_ITEMS.map((item) => {
            const checked = Boolean(participant[item.key]);
            const saving = isFieldSaving(item.key);

            return (
              <div key={item.key} className="lg:flex lg:justify-center">
                {isEditing ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => onUpdateField(participant, item.key, !checked)}
                    aria-pressed={checked}
                    className={`flex w-full items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold leading-tight transition-all active:scale-[0.98] sm:px-3 sm:text-xs lg:w-24 lg:justify-center lg:px-2.5 lg:py-1.5 ${
                      checked
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    } ${saving ? "opacity-60" : ""}`}
                  >
                    <span className="break-keep lg:hidden">{item.label}</span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      {checked ? (
                        <>
                          <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                          <span>O</span>
                        </>
                      ) : (
                        <>
                          <XIcon className="h-3.5 w-3.5 text-slate-400" />
                          <span>X</span>
                        </>
                      )}
                    </span>
                  </button>
                ) : (
                  <div
                    className={`flex w-full items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium leading-tight sm:px-3 sm:text-xs lg:w-20 lg:justify-center lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 ${
                      checked
                        ? "border-emerald-100 bg-emerald-50/60 text-emerald-700"
                        : "border-slate-100 bg-slate-50 text-slate-400"
                    }`}
                  >
                    <span className="break-keep lg:hidden">{item.label}</span>
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        checked
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                      aria-label={`${item.label}: ${checked ? "O" : "X"}`}
                    >
                      {checked ? "O" : "X"}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 데스크탑 전용 수정/완료 버튼 */}
        <div className="hidden lg:flex lg:items-center lg:justify-end">
          <button
            type="button"
            onClick={() => onToggleEdit(participant.id)}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              isEditing
                ? "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            {isEditing ? (
              <>
                <LockIcon className="h-3.5 w-3.5" />
                완료
              </>
            ) : (
              <>
                <EditIcon className="h-3.5 w-3.5" />
                수정
              </>
            )}
          </button>
        </div>

        {/* 모바일 잠금 상태 요약 푸터 */}
        {!isEditing && (
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 lg:hidden">
            <span>사전 준비 {completedPrepCount}/4 완료</span>
            <span>이름 또는 수정을 눌러 변경</span>
          </div>
        )}
      </div>
    </div>
  );
}
