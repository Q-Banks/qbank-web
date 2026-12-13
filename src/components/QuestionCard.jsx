import React, { useState } from 'react';
import { renderDraft } from '../utils/parseQuestion';

const LABELS = ['ক', 'খ', 'গ', 'ঘ'];

function detectCq(question) {
  if (!question) return false;

  const rawType =
    question.q_type ||
    question.question_type?.name ||
    question.question_type ||
    '';
  const typeStr = String(rawType).toLowerCase();
  if (typeStr === 'cq' || typeStr.includes('সৃজনশীল')) {
    return true;
  }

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
  const [isAnswerOpen, setIsAnswerOpen] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [answerPayload, setAnswerPayload] = useState(null);
  const [answerError, setAnswerError] = useState('');

  if (!question) return null;

  const qId = question.question_id || question.id;
  const isCq = detectCq(question);
  const rawOptions = Array.isArray(question.options)
    ? question.options
    : Array.isArray(question.option)
      ? question.option
      : [];
  const options = isCq ? [] : rawOptions.slice(0, 4);
  const sources = question.sources ?? [];

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(qId);
    }
  };

  const handleAnswerButtonClick = async (e) => {
    e.stopPropagation();

    if (isAnswerOpen) {
      setIsAnswerOpen(false);
      return;
    }

    setIsAnswerOpen(true);

    if (answerPayload || !qId) return;

    setLoadingAnswer(true);
    setAnswerError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/v1/questions/${qId}/answer`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        setAnswerPayload(data);
      } else {
        setAnswerError(data.error || 'সঠিক উত্তর আনা যায়নি।');
      }
    } catch (err) {
      console.error('FETCH ANSWER ERROR:', err);
      setAnswerError('সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না।');
    } finally {
      setLoadingAnswer(false);
    }
  };

  const apiCorrectIdx =
    answerPayload &&
    Number.isInteger(answerPayload.correctIndex) &&
    answerPayload.correctIndex >= 0 &&
    answerPayload.correctIndex < options.length
      ? answerPayload.correctIndex
      : null;

  return (
    <article
      onClick={handleCardClick}
      className={`relative w-full max-w-full overflow-hidden cursor-pointer rounded-2xl border bg-white p-4 sm:p-5 shadow-2xs transition-all hover:shadow-md ${
        isSelected
          ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-200'
          : 'border-slate-200 hover:border-emerald-300'
      } print:border-none print:p-1 print:shadow-none print:mb-2`}
    >
      {/* Question Header & Checkbox */}
      <header className="mb-3 flex items-center justify-between gap-2 min-w-0 no-print">
        <div className="flex items-center gap-3 min-w-0">
          {onSelect && (
            <input
              type="checkbox"
              checked={!!isSelected}
              onClick={(e) => e.stopPropagation()}
              onChange={() => onSelect(qId)}
              className="h-5 w-5 shrink-0 cursor-pointer rounded accent-emerald-600"
              aria-label={`Select question ${index + 1}`}
            />
          )}
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-2 text-xs font-bold text-white">
            {index + 1}
          </span>
          {isCq && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              সৃজনশীল (CQ)
            </span>
          )}
        </div>

        {isSelected && (
          <span className="shrink-0 text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            ✓ নির্বাচিত
          </span>
        )}
      </header>

      {/* Question Stem (Title) */}
      <div className="flex items-start gap-1.5 min-w-0 text-sm sm:text-base font-bold text-slate-900 font-kalpurush leading-relaxed">
        <span className="text-emerald-700 shrink-0 print:inline">{index + 1}.</span>
        <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
          {renderDraft(question.question_text)}
        </div>
      </div>

      {/* Options Grid (শুধু MCQ-এর জন্য) */}
      {!isCq && options.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 min-w-0 print:grid-cols-2">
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
                className={`flex items-center justify-between gap-2 min-w-0 rounded-xl border px-3 py-2 transition-all text-xs sm:text-sm select-none ${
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
                  <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    {renderDraft(opt)}
                  </div>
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

      {/* Bottom Bar: বামে নিচে সঠিক উত্তর বাটন ও নিচে উত্তর বক্স */}
      <footer className="mt-3 border-t border-slate-100 pt-2.5 font-kalpurush print:border-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleAnswerButtonClick}
            className="no-print rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 cursor-pointer"
          >
            {isAnswerOpen ? 'উত্তর লুকান' : 'সঠিক উত্তর দেখুন'}
          </button>

          {sources.length > 0 && (
            <div className="ml-auto flex flex-wrap justify-end gap-1.5 text-[11px] text-slate-400 font-medium">
              {sources.map((s, i) => (
                <span
                  key={i}
                  className="bg-slate-100 px-2 py-0.5 rounded print:bg-transparent text-slate-600 font-bold"
                >
                  {s.board}
                  {s.year ? ` '${s.year}` : ''}
                </span>
              ))}
            </div>
          )}
        </div>

        {isAnswerOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="no-print mt-2.5 w-fit max-w-full rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs text-emerald-950"
          >
            {loadingAnswer ? (
              <span className="font-semibold text-slate-600">
                সঠিক উত্তর লোড হচ্ছে...
              </span>
            ) : answerError ? (
              <span className="font-semibold text-rose-600">{answerError}</span>
            ) : apiCorrectIdx !== null ? (
              <div className="flex flex-wrap items-center gap-2 font-bold">
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-black text-white">
                  {LABELS[apiCorrectIdx]}
                </span>
                <span>সঠিক উত্তর:</span>
                <div className="font-semibold text-emerald-900">
                  {renderDraft(options[apiCorrectIdx])}
                </div>
              </div>
            ) : answerPayload?.answerText ? (
              <div className="flex flex-wrap items-center gap-1.5 font-bold">
                <span>সঠিক উত্তর:</span>
                <div className="font-semibold text-emerald-900">
                  {typeof answerPayload.answerText === 'object' ? (
                    renderDraft(answerPayload.answerText)
                  ) : (
                    <span>{String(answerPayload.answerText)}</span>
                  )}
                </div>
              </div>
            ) : (
              <span className="font-semibold text-slate-600">
                এই প্রশ্নের সঠিক উত্তর এখনো সেভ করা হয়নি।
              </span>
            )}
          </div>
        )}
      </footer>
    </article>
  );
}