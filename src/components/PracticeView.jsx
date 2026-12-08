import React, { useState, useEffect } from 'react';
import QuestionCard from './QuestionCard';
import Pagination from './Pagination';
import { authenticatedFetch } from '../utils/auth';

export default function PracticeView({ user, isTeacherMode, onBack, onFinishSelection }) {
  // Filter Selection States
  const [selectedClass, setSelectedClass] = useState('SSC');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('');
  const [questionType, setQuestionType] = useState('MCQ');

  // Data States
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Selected Question Tracker
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
  const [selectedQuestionsObjects, setSelectedQuestionsObjects] = useState([]);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // 1. Reset Page when Filters Change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedClass, selectedSubject, selectedChapter, questionType]);

  // 2. Fetch Subjects when Class Changes
  useEffect(() => {
    if (!selectedClass) return;
    const fetchSubjects = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await authenticatedFetch(`http://localhost:3000/api/v1/subjects?class_name=${selectedClass}`, {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setSubjects(data);
          if (data.length > 0) setSelectedSubject(data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      }
    };
    fetchSubjects();
  }, [selectedClass]);

  // 3. Fetch Chapters when Subject Changes
  useEffect(() => {
    if (!selectedClass || !selectedSubject) return;
    const fetchChapters = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await authenticatedFetch(
          `http://localhost:3000/api/v1/chapters?class_name=${selectedClass}&subject=${encodeURIComponent(selectedSubject)}`,
          { headers: { Authorization: token ? `Bearer ${token}` : '' } }
        );
        const data = await res.json();
        if (data.ok && Array.isArray(data.data)) {
          setChapters(data.data);
          if (data.data.length > 0) setSelectedChapter(data.data[0].title);
        }
      } catch (err) {
        console.error('Failed to fetch chapters:', err);
      }
    };
    fetchChapters();
  }, [selectedClass, selectedSubject]);

  // 4. Fetch Questions (Runs on Filter & Page Change)
  useEffect(() => {
    if (!selectedClass || !selectedSubject) return;
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const qTypeParam = questionType === 'MCQ' ? 'MCQ' : 'CQ';
        
        let url = `http://localhost:3000/api/v1/questions?class_name=${encodeURIComponent(selectedClass)}&subject=${encodeURIComponent(selectedSubject)}&question_type=${encodeURIComponent(qTypeParam)}&page=${currentPage}&limit=20`;
        if (selectedChapter && selectedChapter.trim() !== '') {
          url += `&title=${encodeURIComponent(selectedChapter.trim())}`;
        }

        const res = await authenticatedFetch(url, {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        });
        const data = await res.json();

        if (data.ok && Array.isArray(data.data)) {
          setQuestions(data.data);
          setTotalPages(data.total_pages || 1);
        } else {
          setQuestions([]);
          setTotalPages(1);
        }
      } catch (err) {
        console.error('Failed to fetch questions:', err);
        setQuestions([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [selectedClass, selectedSubject, selectedChapter, questionType, currentPage]);

  // Handle Question Selection Toggle (Only active if Teacher Mode)
  const handleToggleQuestionSelect = (question) => {
    if (!isTeacherMode) {
      alert("Practice page-a thaka obosthay apni question select korte parben na, doya kore teacher hisabe dhukun.");
      return;
    }

    const qId = question.question_id || question.id;
    if (selectedQuestionIds.includes(qId)) {
      setSelectedQuestionIds(prev => prev.filter(id => id !== qId));
      setSelectedQuestionsObjects(prev => prev.filter(q => (q.question_id || q.id) !== qId));
    } else {
      setSelectedQuestionIds(prev => [...prev, qId]);
      setSelectedQuestionsObjects(prev => [...prev, question]);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 font-kalpurush px-4 sm:px-8 py-6 pb-32">
      
      {/* Top Header */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between mb-6 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-sm rounded-xl transition cursor-pointer flex items-center space-x-2"
        >
          <span>← ল্যান্ডিং পেজে ফিরুন</span>
        </button>
        
        <h2 className="text-xl font-black text-slate-900">
          {isTeacherMode ? (
            <span className="text-emerald-700">[টিচার মোড] প্রশ্ন সিলেক্ট করুন</span>
          ) : (
            <span>প্রশ্ন <span className="text-emerald-600">প্র্যাকটিস জোন</span></span>
          )}
        </h2>
      </div>

      {/* Main Grid Layout */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Left Filter Sidebar */}
        <div className="md:col-span-1 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs h-fit sticky top-20 space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#39e75f]"></span>
            <span>অধ্যায় ফিল্টার</span>
          </h3>

          {/* 1. Class Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">ক্লাস (Class)</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-[#39e75f] cursor-pointer"
            >
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
            </select>
          </div>

          {/* 2. Subject Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">বিষয় (Subject)</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:border-[#39e75f] cursor-pointer"
            >
              {subjects.map((sub, idx) => (
                <option key={idx} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {/* 3. Lesson / Chapter Select List */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">অধ্যায় (Lesson)</label>
            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {chapters.map((chap) => (
                <button
                  key={chap.id}
                  onClick={() => setSelectedChapter(chap.title)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedChapter === chap.title
                      ? 'bg-[#39e75f]/20 border border-[#39e75f] text-emerald-950'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {chap.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Questions Area */}
        <div className="md:col-span-3 space-y-4">
          
          {/* Question Type Toggle */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">প্রশ্নের ধরন:</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setQuestionType('MCQ')}
                className={`px-5 py-1.5 text-xs font-black rounded-xl transition cursor-pointer ${
                  questionType === 'MCQ'
                    ? 'bg-[#39e75f] text-slate-950 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                MCQ (বহুনির্বাচনি)
              </button>
              <button
                onClick={() => setQuestionType('CQ')}
                className={`px-5 py-1.5 text-xs font-black rounded-xl transition cursor-pointer ${
                  questionType === 'CQ'
                    ? 'bg-[#39e75f] text-slate-950 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                CQ (সৃজনশীল)
              </button>
            </div>
          </div>

          {/* Questions Container */}
          {loading ? (
            <div className="w-full py-20 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200/80">
              <div className="w-8 h-8 border-4 border-[#39e75f] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-3 text-sm font-bold text-slate-600">প্রশ্ন লোড হচ্ছে...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="w-full py-16 text-center bg-white rounded-2xl border border-slate-200/80">
              <p className="text-slate-500 font-bold text-sm">এই অধ্যায়ে কোনো প্রশ্ন পাওয়া যায়নি।</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, idx) => {
                const qId = q.question_id || q.id;
                const isSelected = selectedQuestionIds.includes(qId);
                return (
                  <div key={qId || idx} className="relative">
                    <QuestionCard
                      question={q}
                      index={(currentPage - 1) * 20 + idx}
                      isSelected={isSelected}
                      onSelect={() => handleToggleQuestionSelect(q)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>

      </div>

      {/* Floating Action Bar (Only visible when Teacher selects questions) */}
      {isTeacherMode && selectedQuestionIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-4 rounded-full shadow-2xl flex items-center space-x-6 border border-slate-700 animate-fade-in">
          <span className="text-sm font-bold">
            সিলেক্ট করা হয়েছে: <span className="text-[#39e75f] font-extrabold text-base">{selectedQuestionIds.length}</span> টি প্রশ্ন
          </span>
          <button
            onClick={() => onFinishSelection(selectedQuestionIds, selectedQuestionsObjects)}
            className="px-5 py-2.5 bg-[#39e75f] text-slate-950 font-black rounded-full text-xs hover:bg-[#2cd04e] transition cursor-pointer shadow-md"
          >
            প্রশ্ন সিলেক্ট করা শেষ →
          </button>
        </div>
      )}
    </div>
  );
}