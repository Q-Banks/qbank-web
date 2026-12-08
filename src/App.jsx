import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';

// Core Views & Components
import LandingPage from './components/LandingPage';
import PageLoader from './components/PageLoader';
import AuthModal from './components/AuthModal';
import PracticeView from './components/PracticeView';
import TeacherExamBuilder from './components/TeacherExamBuilder';
import PublicExamView from './components/PublicExamView';
import TeacherDashboard from './components/TeacherDashboard';
import UserProfile from './components/UserProfile';

// Utilities
import { authenticatedFetch, clearAuthSession, isTokenExpired } from './utils/auth';

/**
 * Public Exam Route Wrapper for useParams
 */
function PublicExamWrapper() {
  const { examId } = useParams();
  return <PublicExamView examId={examId} />;
}

/**
 * Global Session Expiry / Alert Toast Banner
 */
function SessionNotice({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-5 left-1/2 z-[100] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-amber-200 bg-white px-5 py-4 text-sm font-bold text-slate-800 shadow-xl animate-fade-in"
    >
      <div className="flex items-center justify-between gap-4">
        <span>{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="text-slate-500 hover:text-slate-900 transition cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState(null);
  const [user, setUser] = useState(null);
  const [sessionNotice, setSessionNotice] = useState('');
  const [selectedQuestionsForExam, setSelectedQuestionsForExam] = useState([]);

  const navigate = useNavigate();

  // 1. Listen for global JWT Expiration Event
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setSelectedQuestionsForExam([]);
      setAuthModal(null);
      setSessionNotice('আপনার সেশন শেষ হয়েছে। আবার লগইন করে চালিয়ে যান।');
      navigate('/');
    };

    window.addEventListener('qbank:session-expired', handleSessionExpired);
    return () => window.removeEventListener('qbank:session-expired', handleSessionExpired);
  }, [navigate]);

  // 2. Initial Auth Restore Check
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && isTokenExpired(token)) {
      clearAuthSession();
    } else if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        clearAuthSession();
      }
    } else if (savedUser) {
      clearAuthSession();
    }

    setLoading(false);
  }, []);

  const handleLogout = useCallback(() => {
    clearAuthSession(false);
    setUser(null);
    setSelectedQuestionsForExam([]);
    navigate('/');
  }, [navigate]);

  const handleSwitchToTeacher = async () => {
    if (!user) {
      setAuthModal('login');
      return;
    }

    try {
      const res = await authenticatedFetch('http://localhost:3000/api/v1/teacher/switch-role', {
        method: 'POST',
      });
      if (res.ok) {
        const updatedUser = { ...user, role: 'teacher' };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      if (error?.name !== 'AuthSessionExpiredError') {
        const updatedUser = { ...user, role: 'teacher' };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    }
  };

  const handleNavigate = (view) => {
    if (view === 'teacher') {
      handleSwitchToTeacher();
    } else if (view === 'practice') {
      navigate('/practice');
    } else if (view === 'teacher_practice') {
      navigate('/teacher/builder');
    } else if (view === 'teacher_dashboard') {
      navigate('/teacher/dashboard');
    } else if (view === 'profile') {
      navigate('/profile');
    } else {
      navigate('/');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="w-full min-h-screen bg-white font-kalpurush selection:bg-[#39e75f]/30">
      <Routes>
        {/* 1. Unauthenticated Public Student Exam Route -> /exam/:examId */}
        <Route path="/exam/:examId" element={<PublicExamWrapper />} />

        {/* 2. Profile View Route -> /profile */}
        <Route
          path="/profile"
          element={
            <UserProfile
              user={user}
              onBack={() => navigate('/')}
              onLogout={handleLogout}
              onNavigate={(view) => navigate(view === 'teacher_dashboard' ? '/teacher/dashboard' : '/')}
            />
          }
        />

        {/* 3. Student Practice Route -> /practice */}
        <Route
          path="/practice"
          element={
            <PracticeView
              user={user}
              isTeacherMode={false}
              onBack={() => navigate('/')}
              onFinishSelection={() => {}}
            />
          }
        />

        {/* 4. Teacher Question Picker Route -> /teacher/builder */}
        <Route
          path="/teacher/builder"
          element={
            <PracticeView
              user={user}
              isTeacherMode={true}
              onBack={() => navigate('/')}
              onFinishSelection={(_, selectedObjects) => {
                setSelectedQuestionsForExam(selectedObjects);
                navigate('/teacher/paper');
              }}
            />
          }
        />

        {/* 5. Teacher Exam Printable Canvas Route -> /teacher/paper */}
        <Route
          path="/teacher/paper"
          element={
            <TeacherExamBuilder
              selectedQuestions={selectedQuestionsForExam}
              onBack={() => navigate('/teacher/builder')}
            />
          }
        />

        {/* 6. Teacher Dashboard Route -> /teacher/dashboard */}
        <Route
          path="/teacher/dashboard"
          element={
            <TeacherDashboard
              user={user}
              onBack={() => navigate('/')}
              onCreateNewExam={() => navigate('/teacher/builder')}
            />
          }
        />

        {/* 7. Home Landing Page Route -> / */}
        <Route
          path="/"
          element={
            <LandingPage
              user={user}
              onOpenAuth={(type) => setAuthModal(type)}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
            />
          }
        />
      </Routes>

      {/* Auth Modal */}
      <AuthModal
        isOpen={Boolean(authModal)}
        initialMode={authModal || 'login'}
        onClose={() => setAuthModal(null)}
        onSuccess={(userData) => {
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          setSessionNotice('');
        }}
      />

      {/* Global Session Expiry Notice */}
      <SessionNotice
        message={sessionNotice}
        onDismiss={() => setSessionNotice('')}
      />
    </div>
  );
}