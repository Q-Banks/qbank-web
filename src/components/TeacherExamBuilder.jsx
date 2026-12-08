import React, { useState, useEffect, useRef } from 'react';
import QuestionCard from './QuestionCard';

const API_BASE = 'http://localhost:3000/api/v1';

export default function TeacherExamBuilder({ selectedQuestions, onBack }) {
  const [examTitle, setExamTitle] = useState('এইচএসসি বিশেষ মূল্যায়ন পরীক্ষা');
  const [examTime, setExamTime] = useState('৩০ মিনিট');
  const [totalMarks, setTotalMarks] = useState(selectedQuestions.length);
  const [publicUrl, setPublicUrl] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showAnswerMode, setShowAnswerMode] = useState(false);

  // 🟢 PDF states
  const [pdfLoading, setPdfLoading] = useState(false); // 'paper-preview' | 'paper-download' | 'key-preview' | 'key-download' | false
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfKind, setPdfKind] = useState('paper'); // 'paper' | 'key'
  const [previewOpen, setPreviewOpen] = useState(false);
  const pdfUrlRef = useRef(null);

  const [answersMap, setAnswersMap] = useState(() => {
    const initial = {};
    selectedQuestions.forEach((q) => {
      const id = q.question_id || q.id;
      initial[id] = 0;
    });
    return initial;
  });

  const handleOptionSelect = (qId, optionIdx) => {
    setAnswersMap((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  // unmount-e blob URL clean
  useEffect(() => {
    return () => {
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    };
  }, []);

  // ---------- PDF helpers ----------
  const fetchPdfBlob = async (withAnswers) => {
    const token = localStorage.getItem('token');
    const questionIds = selectedQuestions.map((q) => q.question_id || q.id);

    const res = await fetch(`http://localhost:3000/api/v1/teacher/exam-pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify({
        questionIds,
        answers: answersMap,
        meta: { title: examTitle, time: examTime, marks: totalMarks },
        showAnswers: withAnswers,
      }),
    });

    if (!res.ok) {
      let msg = 'PDF তৈরি করা যায়নি';
      try {
        const j = await res.json();
        msg = j.detail || j.error || msg;
      } catch (_) {}
      throw new Error(msg);
    }
    return res.blob();
  };

  const saveBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handlePreviewPdf = async (withAnswers) => {
    setPdfLoading(withAnswers ? 'key-preview' : 'paper-preview');
    try {
      const blob = await fetchPdfBlob(withAnswers);
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
      const url = URL.createObjectURL(blob);
      pdfUrlRef.current = url;
      setPdfUrl(url);
      setPdfKind(withAnswers ? 'key' : 'paper');
      setPreviewOpen(true);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadPdf = async (withAnswers) => {
    setPdfLoading(withAnswers ? 'key-download' : 'paper-download');
    try {
      const blob = await fetchPdfBlob(withAnswers);
      saveBlob(blob, withAnswers ? 'answer-key.pdf' : 'question-paper.pdf');
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setPdfLoading(false);
    }
  };

  const closePreview = () => setPreviewOpen(false);

  // ---------- Public exam ----------
  const handleCreatePublicExam = async () => {
    if (!examTitle.trim()) {
      alert('দয়া করে পরীক্ষার নাম দিন!');
      return;
    }

    setIsCreating(true);
    try {
      const token = localStorage.getItem('token');
      const questionsWithAnswers = selectedQuestions.map((q) => {
        const id = q.question_id || q.id;
        return { questionId: id, correctOption: answersMap[id] ?? 0 };
      });

      const res = await fetch(`${API_BASE}/teacher/exams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({
          title: examTitle,
          time: examTime,
          marks: totalMarks,
          questionsWithAnswers,
        }),
      });

      const data = await res.json();
      setIsCreating(false);

      if (data.ok) {
        setPublicUrl(`${window.location.origin}/exam/${data.examId}`);
      } else {
        alert('পরীক্ষা তৈরি করতে সমস্যা হয়েছে!');
      }
    } catch (err) {
      setIsCreating(false);
      console.error(err);
    }
  };

  const Spinner = () => (
    <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
  );

  const PdfButton = ({ id, onClick, className, children }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={!!pdfLoading}
      className={`px-4 py-2.5 font-bold text-xs rounded-xl transition cursor-pointer flex items-center space-x-2 disabled:opacity-60 disabled:cursor-wait ${className}`}
    >
      {pdfLoading === id && <Spinner />}
      <span>{children}</span>
    </button>
  );

  return (
    <div className="w-full min-h-screen bg-slate-50 font-kalpurush p-4 sm:p-8">
      <style>{`
        @media print {
          body { background: white !important; font-size: 11px !important; color: black !important; }
          .no-print { display: none !important; }
          .print-container { width: 100% !important; max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
          .print-grid { display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
          .print-card { border: none !important; padding: 2px 0 !important; page-break-inside: avoid; }
        }
      `}</style>

      <div className="max-w-5xl mx-auto space-y-6 print-container">
        {/* Controls Panel */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-4 no-print">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              ← প্রশ্ন নির্বাচনে ফিরে যান
            </button>
            <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
              নির্বাচিত প্রশ্ন: {selectedQuestions.length} টি
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">পরীক্ষার নাম (Header Title)</label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="উদাহরণ: HSC পদার্থবিজ্ঞান ১ম পত্র - স্পেশাল এক্সাম"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:outline-none focus:border-[#39e75f]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">সময় ও মান</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={examTime}
                  onChange={(e) => setExamTime(e.target.value)}
                  placeholder="৩০ মিনিট"
                  className="w-1/2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  placeholder="পূর্ণমান"
                  className="w-1/2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* উত্তর নির্বাচন মোড */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAnswerMode(!showAnswerMode)}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center space-x-2 ${
                showAnswerMode
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span>{showAnswerMode ? '✓ উত্তর চিহ্নিতকরণ সম্পন্ন' : '✏️ সঠিক উত্তর নির্বাচন মোড অন করুন'}</span>
            </button>

            <button
              type="button"
              onClick={() => alert('AI দিয়ে সঠিক উত্তর নির্বাচন করার ফিচারটি পরবর্তীতে যুক্ত করা হবে!')}
              className="px-4 py-2.5 bg-slate-100 text-slate-500 font-bold text-xs rounded-xl border border-slate-200 cursor-not-allowed flex items-center space-x-1.5 opacity-80"
              title="শীঘ্রই আসছে"
            >
              <span>🤖 AI দিয়ে সঠিক উত্তর সিলেক্ট করুন (Coming Soon)</span>
            </button>
          </div>

          {/* 📄 PDF Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div className="p-3 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-xs font-black text-slate-700">📄 প্রশ্নপত্র (PDF)</p>
              <div className="flex flex-wrap gap-2">
                <PdfButton
                  id="paper-preview"
                  onClick={() => handlePreviewPdf(false)}
                  className="bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
                >
                  👁️ প্রিভিউ
                </PdfButton>
                <PdfButton
                  id="paper-download"
                  onClick={() => handleDownloadPdf(false)}
                  className="bg-slate-900 text-white hover:bg-slate-800"
                >
                  ⬇️ ডাউনলোড
                </PdfButton>
              </div>
            </div>

            <div className="p-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 space-y-2">
              <p className="text-xs font-black text-emerald-800">🔑 উত্তরপত্র (Answer Key)</p>
              <div className="flex flex-wrap gap-2">
                <PdfButton
                  id="key-preview"
                  onClick={() => handlePreviewPdf(true)}
                  className="bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                >
                  👁️ প্রিভিউ
                </PdfButton>
                <PdfButton
                  id="key-download"
                  onClick={() => handleDownloadPdf(true)}
                  className="bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  ⬇️ ডাউনলোড
                </PdfButton>
              </div>
            </div>
          </div>

          {/* Online exam link */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleCreatePublicExam}
              disabled={isCreating}
              className="w-full py-3 bg-[#39e75f] text-slate-950 font-black text-sm rounded-xl hover:bg-[#2cd04e] transition shadow-md cursor-pointer flex items-center justify-center space-x-2"
            >
              <span>{isCreating ? 'পাবলিক লিংক তৈরি হচ্ছে...' : '🔗 অনলাইন এক্সাম লিংক তৈরি করুন'}</span>
            </button>
          </div>

          {publicUrl && (
            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
              <p className="text-xs font-bold text-emerald-800">✅ পাবলিক এক্সাম লিংক সফলভাবে তৈরি হয়েছে!</p>
              <div className="flex items-center justify-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-mono text-slate-800 w-full max-w-md text-center select-all"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(publicUrl);
                    alert('লিংক কপি হয়েছে!');
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition cursor-pointer"
                >
                  কপি লিংক
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Question Paper Canvas */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 print:shadow-none print:border-none print:p-0">
          <div className="text-center border-b border-slate-200 pb-4">
            <h1 className="text-2xl font-black text-slate-900">{examTitle || 'পরীক্ষার প্রশ্নপত্র'}</h1>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mt-2 px-2">
              <span>সময়: {examTime}</span>
              <span>বিষয়: বহুনির্বাচনী প্রশ্নপত্র</span>
              <span>পূর্ণমান: {totalMarks}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-grid">
            {selectedQuestions.map((q, idx) => {
              const qId = q.question_id || q.id;
              return (
                <div key={qId || idx} className="print-card">
                  <QuestionCard
                    question={q}
                    index={idx}
                    isTeacherMode={showAnswerMode}
                    correctOption={showAnswerMode ? answersMap[qId] ?? 0 : null}
                    onSelectCorrectOption={(optIdx) => handleOptionSelect(qId, optIdx)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 🟢 PDF Preview Modal */}
      {previewOpen && pdfUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 no-print"
          onClick={closePreview}
        >
          <div
            className="bg-white w-full max-w-5xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
              <span className="text-sm font-black text-slate-800">
                {pdfKind === 'key' ? '🔑 উত্তরপত্র প্রিভিউ' : '📄 প্রশ্নপত্র প্রিভিউ'}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={pdfUrl}
                  download={pdfKind === 'key' ? 'answer-key.pdf' : 'question-paper.pdf'}
                  className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition"
                >
                  ⬇️ ডাউনলোড
                </a>
                <button
                  type="button"
                  onClick={closePreview}
                  className="px-4 py-2 bg-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-300 transition cursor-pointer"
                >
                  ✕ বন্ধ করুন
                </button>
              </div>
            </div>
            <iframe title="PDF Preview" src={pdfUrl} className="flex-1 w-full border-0" />
          </div>
        </div>
      )}
    </div>
  );
}