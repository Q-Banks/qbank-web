import React, { useState, useEffect } from 'react';
import { authenticatedFetch } from '../utils/auth';

export default function TeacherDashboard({ user, onBack, onCreateNewExam }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected Exam Details State
  const [selectedExamDetails, setSelectedExamDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('results'); // 'results' or 'questions'

  useEffect(() => {
    fetchTeacherExams();
  }, []);

  const fetchTeacherExams = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await authenticatedFetch('http://localhost:3000/api/v1/teacher/my-exams', {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '' 
        }
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setExams(data.exams || []);
      }
    } catch (err) {
      console.error('Failed to fetch exams', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewExamDetails = async (examId) => {
    setDetailsLoading(true);
    setActiveTab('results');
    try {
      const token = localStorage.getItem('token');
      const res = await authenticatedFetch(`http://localhost:3000/api/v1/teacher/exams/${examId}/details`, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '' 
        }
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSelectedExamDetails(data);
      }
    } catch (err) {
      console.error('Error fetching exam details', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const optionLabels = ['ক', 'খ', 'গ', 'ঘ'];

  return (
    <div className="w-full min-h-screen bg-slate-50 font-kalpurush p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">শিক্ষক ড্যাশবোর্ড (Exam Analytics)</h1>
            <p className="text-xs text-slate-500 mt-1">আপনার তৈরি করা পরীক্ষা, শিক্ষার্থী পার্টিসিপেন্ট ও ফলাফল পর্যবেক্ষণ করুন</p>
          </div>
          <div className="flex items-center space-x-3">
            {/* 💡 type="button" যোগ করা হয়েছে */}
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              ← হোমে ফিরে যান
            </button>
            <button
              type="button"
              onClick={onCreateNewExam}
              className="px-5 py-2.5 bg-[#39e75f] text-slate-950 font-black text-xs rounded-xl hover:bg-[#2cd04e] transition shadow-sm cursor-pointer"
            >
              ➕ নতুন পরীক্ষা তৈরি করুন
            </button>
          </div>
        </div>

        {/* Exams Table Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">📋 আপনার তৈরিকৃত পরীক্ষাসমূহ</h2>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
              মোট পরীক্ষা: {exams.length} টি
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 font-bold text-sm">পরীক্ষার তালিকা লোড হচ্ছে...</div>
          ) : exams.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-bold text-sm">
              এখনো কোনো পরীক্ষা তৈরি করা হয়নি। "নতুন পরীক্ষা তৈরি করুন" বাটনে চাপ দিন!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  onClick={() => handleViewExamDetails(exam.id)}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-emerald-50/40 transition cursor-pointer gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-slate-900 hover:text-emerald-700 transition">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">
                      তৈরির সময়: {new Date(exam.created_at).toLocaleString('bn-BD')}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 font-black text-xs rounded-lg">
                      👥 {exam.participant_count || 0} জন শিক্ষার্থী পরীক্ষা দিয়েছে
                    </span>
                    <button 
                      type="button"
                      className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-emerald-600 transition"
                    >
                      ফলাফল ও বিবরণ দেখুন →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details & Result Modal */}
        {(selectedExamDetails || detailsLoading) && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
              
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    {selectedExamDetails?.exam?.title || 'পরীক্ষার তথ্য লোড হচ্ছে...'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    মোট পরীক্ষা দিয়েছে: {selectedExamDetails?.participants?.length || 0} জন | মোট প্রশ্ন: {selectedExamDetails?.questions?.length || 0} টি
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedExamDetails(null)}
                  className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-rose-500 hover:text-white transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Navigation Tabs inside Modal */}
              <div className="flex border-b border-slate-200 bg-white px-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('results')}
                  className={`py-3 px-4 font-black text-xs border-b-2 transition cursor-pointer ${
                    activeTab === 'results'
                      ? 'border-[#39e75f] text-emerald-800'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📊 পার্টিসিপেন্ট তালিকা ও রেজাল্ট ({selectedExamDetails?.participants?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('questions')}
                  className={`py-3 px-4 font-black text-xs border-b-2 transition cursor-pointer ${
                    activeTab === 'questions'
                      ? 'border-[#39e75f] text-emerald-800'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📝 পরীক্ষায় থাকা প্রশ্ন ও সঠিক উত্তর ({selectedExamDetails?.questions?.length || 0})
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto flex-1">
                {detailsLoading ? (
                  <div className="py-12 text-center text-slate-400 font-bold text-sm">ডেটা লোড হচ্ছে...</div>
                ) : activeTab === 'results' ? (
                  selectedExamDetails?.participants?.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 font-bold text-sm">
                      এখনো কোনো শিক্ষার্থী এই পরীক্ষায় অংশ নেয়নি।
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-xs font-bold text-slate-600 border-b border-slate-200">
                            <th className="p-3 pl-4">#</th>
                            <th className="p-3">শিক্ষার্থীর নাম</th>
                            <th className="p-3 text-center">প্রাপ্ত নম্বর / মোট</th>
                            <th className="p-3 text-center">শতকরা (%)</th>
                            <th className="p-3 text-right pr-4">জমা দেওয়ার সময়</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm font-semibold">
                          {selectedExamDetails?.participants?.map((sub, idx) => {
                            const percentage = Math.round((sub.score / sub.total_questions) * 100);
                            return (
                              <tr key={sub.id || idx} className="hover:bg-slate-50/60">
                                <td className="p-3 pl-4 font-black text-slate-400 text-xs">#{idx + 1}</td>
                                <td className="p-3 font-bold text-slate-900">{sub.student_name}</td>
                                <td className="p-3 text-center font-black text-slate-900">
                                  {sub.score} / {sub.total_questions}
                                </td>
                                <td className="p-3 text-center">
                                  <span className={`px-2.5 py-1 rounded-md text-xs font-black ${
                                    percentage >= 80 ? 'bg-emerald-100 text-emerald-800' :
                                    percentage >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                                  }`}>
                                    {percentage}%
                                  </span>
                                </td>
                                <td className="p-3 text-right pr-4 text-xs text-slate-500">
                                  {new Date(sub.submitted_at).toLocaleString('bn-BD')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )
                ) : (
                  <div className="space-y-4">
                    {selectedExamDetails?.questions?.map((q, idx) => (
                      <div key={q.question_id || idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                        <div className="font-bold text-sm text-slate-900">
                          {idx + 1}. {typeof q.question_text === 'string' ? q.question_text : q.question_text?.blocks?.[0]?.text || 'প্রশ্ন'}
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          {Array.isArray(q.options) && q.options.map((opt, optIdx) => (
                            <div
                              key={optIdx}
                              className={`p-2 rounded-xl text-xs font-bold border ${
                                q.correct_option === optIdx
                                  ? 'bg-[#39e75f]/20 border-[#39e75f] text-emerald-900 font-black'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              ({optionLabels[optIdx]}) {typeof opt === 'string' ? opt : opt?.blocks?.[0]?.text || ''}
                              {q.correct_option === optIdx && '  ✓ (সঠিক উত্তর)'}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedExamDetails(null)}
                  className="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}