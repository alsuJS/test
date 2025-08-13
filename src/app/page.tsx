'use client';

import { useState } from 'react';

export default function HomePage() {
  const [audioUrl, setAudioUrl] = useState('');
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTranscribe = async () => {
    if (!audioUrl) {
      setError('Дууны URL-ээ оруулна уу.');
      return;
    }

    setLoading(true);
    setError('');
    setTranscription('');

    try {
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ audioUrl }),
      });

      if (!response.ok) {
        throw new Error('Транскрипцийн хүсэлт амжилтгүй боллоо.');
      }

      const data = await response.json();
console.log("Response from API:", data); // Энэ мөр маш чухал!

if (data && typeof data.text === 'string' && data.text.length > 0) {
  setTranscription(data.text);
} else {
  setError('Текст олдсонгүй. Серверээс ирсэн хариуг шалгана уу.');
}
    } catch (err: any) {
      setError(err.message || 'Дууг текст болгоход алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: 'auto', padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Дууг Текст болгох</h1>
      <div style={{ marginBottom: '1rem' }}>
        <p>
          **Жишээ URL**: https://assembly.ai/wildfires.mp3
        </p>
      </div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <input
          type="text"
          value={audioUrl}
          onChange={(e) => setAudioUrl(e.target.value)}
          placeholder="Дууны URL-ийг энд оруулна уу..."
          style={{ flex: 1, padding: '0.5rem', fontSize: '1rem' }}
        />
        <button
          onClick={handleTranscribe}
          disabled={loading}
          style={{ padding: '0.5rem 1rem', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Хувиргаж байна...' : 'Эхлүүлэх'}
        </button>
      </div>

      {error && <p style={{ color: 'red', marginTop: '1rem' }}>Алдаа: {error}</p>}

      {transcription && (
        <div style={{ marginTop: '2rem', border: '1px solid #ccc', padding: '1rem', borderRadius: '4px' }}>
          <h2 style={{ marginBottom: '1rem' }}>Транскрипцийн Үр Дүн:</h2>
          <p>{transcription}</p>
        </div>
      )}
    </div>
  );
}