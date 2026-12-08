import React, { useState, useEffect } from 'react';
import QuestionCard from './QuestionCard';

export default function PublicExamView({ examId }) {
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [studentName, setStudentName] = useState('');
  const [studentAnswers, setStudentAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/teacher/public-exam/${examId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setExam(data.exam);
          setQuestions(data.questions);
        }
      })
      .catch((err) => console.error('Failed to fetch exam:', err))
      .finally(() => setLoading(false));
  }, [examId]);

  // অপশনে সিলেক্ট করলে উত্তর হ্যান্ডেল করার লজিক
  const handleOptionSelect = (qId, optionIdx) => {
    if (submitted) return; // পরীক্ষা জমা হওয়ার পর পরিবর্তন বন্ধ
    setStudentAnswers((prev) => ({
      ...prev,
      [qId]: optionIdx,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentName.trim()) {
      alert('দয়া করে আপনার নাম লিখুন!');
      return;
    }

    const answeredCount = Object.keys(studentAnswers).length;
    if (answeredCount < questions.length) {
      const confirmSubmit = window.confirm(
        `আপনি ${questions.length}টি প্রশ্নের মধ্যে ${answeredCount}টির উত্তর দিয়েছেন। পরীক্ষা কি জমা দিতে চান?`
      );
      if (!confirmSubmit) return;
    }

    try {
      const res = await fetch('http://localhost:3000/api/v1/teacher/public-exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, studentName, studentAnswers }),
      });

      const data = await res.json();
      if (data.ok) {
        setScore(data.score);
        setTotalQuestions(data.totalQuestions || questions.length);
        setSubmitted(true);
      } else {
        alert('উত্তরপত্র জমা দিতে সমস্যা হয়েছে!');
      }
    } catch (err) {
      console.error('Submission error:', err);
      alert('সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 font-kalpurush">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 font-bold text-slate-700 text-sm">পরীক্ষা লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-kalpurush font-bold text-rose-600">
        পরীক্ষাটি পাওয়া যায়নি বা মুছে ফেলা হয়েছে।
      </div>
    );
  }

  const answeredCount = Object.keys(studentAnswers).length;

  return (
    <div className="w-full min-h-screen bg-slate-50 font-kalpurush p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Panel */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-4 text-center">
          <span className="px-3.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full uppercase tracking-wider">
            অনলাইন এক্সাম পোর্টাল
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">{exam.title}</h1>
          
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-600 border-t border-slate-100 pt-3">
            <span>শিক্ষক: <strong className="text-slate-800">{exam.teacher_name || 'নির্ধারিত শিক্ষক'}</strong></span>
            <span>•</span>
            <span>মোট প্রশ্ন: <strong className="text-slate-800">{questions.length} টি</strong></span>
            {!submitted && (
              <>
                <span>•</span>
                <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  উত্তর প্রদান করা হয়েছে: {answeredCount}/{questions.length}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Submitted Result View */}
        {submitted ? (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-3xl font-black shadow-inner">
              ✓
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900">
                অভিনন্দন {studentName}!
              </h2>
              <p className="text-sm font-bold text-slate-600">আপনার পরীক্ষা সফলভাবে জমা নেওয়া হয়েছে।</p>
            </div>

            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl inline-block min-w-[240px]">
              <p className="text-xs font-black uppercase text-emerald-800 tracking-wider">আপনার অর্জিত স্কোর</p>
              <p className="text-4xl font-black text-emerald-600 mt-2">{score} / {totalQuestions}</p>
            </div>
          </div>
        ) : (
          /* Student Exam Form */
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Student Name Box */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wide">
                আপনার পূর্ণ নাম (Student Name) *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="উদাহরণ: সাব্বির আহমেদ"
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((q, idx) => {
                const qId = q.question_id || q.id;
                const selectedOpt = studentAnswers[qId];

                return (
                  <QuestionCard
                    key={qId || idx}
                    question={q}
                    index={idx}
                    isTeacherMode={true} // Option-এ ক্লিক করতে সুবিধা নিশ্চিত করার জন্য
                    correctOption={selectedOpt} // সিলেক্টেড অপশন হাইলাইট করার জন্য
                    onSelectCorrectOption={(optIdx) => handleOptionSelect(qId, optIdx)}
                  />
                );
              })}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 bg-[#39e75f] hover:bg-[#2cd04e] text-slate-950 font-black rounded-2xl transition cursor-pointer text-base shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
            >
              <span>উত্তরপত্র জমা দিন (Submit Exam) 🚀</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}