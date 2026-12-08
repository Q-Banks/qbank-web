import React from 'react';
import { renderDraft } from '../utils/parseQuestion';

const LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function detectCq(question) {
  if (!question) return false;

  // 1. q_type বা question_type থেকে চেক
  const rawType =
    question.q_type ||
    question.question_type?.name ||
    question.question_type ||
    '';
  const typeStr = String(rawType).toLowerCase();
  if (typeStr === 'cq' || typeStr.includes('সৃজনশীল')) {
    return true;
  }

  // 2. Fallback: question_text-এর blocks-এ ক. এবং খ. থাকলে CQ হিসেবে ধরা
  const blocks = question.question_text?.blocks;
  if (Array.isArray(blocks)) {
    const joined = blocks.map((b) => b?.text || '').join('\n');
    if (/(?:^|\n)\s*ক[.।)]/m.test(joined) && /(?:^|\n)\s*খ[.।)]/m.test(joined)) {
      return true;
    }
  }

  return false;
}

export default function QuestionCard({
  question,
  index,
  isSelected = false,
  onSelect,
  isTeacherMode = false,
  correctOption = null,
  onSelectCorrectOption = null,
}) {
  if (!question) return null;

  const qId = question.id || question.question_id;
  const isCq = detectCq(question);
  const rawOptions = Array.isArray(question.options)
    ? question.options
    : Array.isArray(question.option)
      ? question.option
      : [];
  // CQ হলে কোনো অপশন দেখাবো না; MCQ হলে সর্বোচ্চ ৪টি অপশন নেবো
  const options = isCq ? [] : rawOptions.slice(0, 4);
  const sources = question.sources ?? [];

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(qId);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      className={`relative cursor-pointer rounded-2xl border bg-white p-4 sm:p-5 shadow-2xs transition-all hover:shadow-md ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-200'
          : 'border-slate-200 hover:border-emerald-300'
      } print:border-none print:p-1 print:shadow-none print:mb-2`}
    >
      {/* Question Header & Checkbox */}
      <header className="mb-3 flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          {onSelect && (
            <input
              type="checkbox"
              checked={!!isSelected}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onSelect(qId)}
              className="h-5 w-5 cursor-pointer rounded accent-emerald-600"
              aria-label={`Select question ${index + 1}`}
            />
          )}
          <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-emerald-600 px-2 text-xs font-bold text-white">
            {index + 1}
          </span>
          {isCq && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              সৃজনশীল (CQ)
            </span>
          )}
        </div>

        {isSelected && (
          <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            ✓ নির্বাচিত
          </span>
        )}
      </header>

      {/* Question Stem (Title) */}
      <div className="text-sm sm:text-base font-bold text-slate-900 font-kalpurush leading-relaxed">
        <span className="text-emerald-700 mr-1.5 print:inline">{index + 1}.</span>
        <div className="inline-block w-[calc(100%-2rem)] align-top">
          {renderDraft(question.question_text)}
        </div>
      </div>

      {/* Options Grid (শুধু MCQ-এর জন্য) */}
      {!isCq && options.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2">
          {options.map((opt, optIdx) => {
            const isSelectedCorrect = isTeacherMode && correctOption === optIdx;

            return (
              <div
                key={optIdx}
                onClick={(e) => {
                  if (isTeacherMode && onSelectCorrectOption) {
                    e.stopPropagation();
                    onSelectCorrectOption(optIdx);
                  }
                }}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 transition-all text-xs sm:text-sm select-none ${
                  isTeacherMode ? 'cursor-pointer hover:border-emerald-500' : ''
                } ${
                  isSelectedCorrect
                    ? 'border-emerald-500 bg-emerald-100/80 font-bold text-emerald-950 ring-2 ring-emerald-200'
                    : 'border-slate-100 bg-slate-50 text-slate-800 print:border-none print:bg-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                      isSelectedCorrect
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600 print:border print:border-slate-400'
                    }`}
                  >
                    {LABELS[optIdx] ?? optIdx + 1}
                  </span>
                  <div className="min-w-0 flex-1">{renderDraft(opt)}</div>
                </div>

                {isSelectedCorrect && (
                  <span className="text-[10px] font-black text-emerald-800 bg-emerald-200 px-1.5 py-0.5 rounded ml-1 shrink-0 no-print">
                    ✓ সঠিক
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Footer tags */}
      {sources.length > 0 && (
        <footer className="mt-3 flex justify-end text-[11px] text-slate-400 font-medium border-t border-slate-100 pt-2 print:border-none">
          {sources.map((s, i) => (
            <span
              key={i}
              className="bg-slate-100 px-2 py-0.5 rounded print:bg-transparent text-slate-600 font-bold"
            >
              {s.board}
              {s.year ? ` '${s.year}` : ''}
            </span>
          ))}
        </footer>
      )}
    </article>
  );
}