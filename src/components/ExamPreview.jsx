import { useState, useEffect } from 'react';

export default function ExamPreview({ questionIds, meta }) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const r = await fetch('http://localhost:3000/api/v1/teacher/exam-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds, meta, showAnswers }),
      });
      if (!r.ok) throw new Error((await r.json()).detail || 'Failed');
      const blob = await r.blob();
      setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  return (
    <div>
      <label>
        <input type="checkbox" checked={showAnswers}
               onChange={(e) => setShowAnswers(e.target.checked)} /> উত্তরপত্র
      </label>
      <button onClick={generate} disabled={loading}>
        {loading ? 'তৈরি হচ্ছে...' : 'Preview'}
      </button>

      {url && (
        <>
          <a href={url} download={showAnswers ? 'answers.pdf' : 'exam.pdf'}>
            <button>Download PDF</button>
          </a>
          <iframe src={url} title="preview" style={{ width: '100%', height: '85vh', border: 0 }} />
        </>
      )}
    </div>
  );
}