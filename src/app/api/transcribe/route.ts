import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const baseUrl = 'https://api.assemblyai.com';
const API_KEY = process.env.ASSEMBLYAI_API_KEY;

export async function POST(req: NextRequest) {
  try {
    const { audioUrl } = await req.json();

    if (!API_KEY) {
      return NextResponse.json({ error: 'API key not found.' }, { status: 500 });
    }

    const headers = {
      authorization: API_KEY,
      'Content-Type': 'application/json',
    };

    // 1. Send transcription request
    const data = {
      audio_url: audioUrl,
      speech_model: 'universal',
    };

    const url = `${baseUrl}/v2/transcript`;
    const response = await axios.post(url, data, { headers });

    const transcriptId = response.data.id;
    const pollingEndpoint = `${baseUrl}/v2/transcript/${transcriptId}`;

    // 2. Poll for the transcription result
    let transcriptionResult = null;
    while (true) {
      const pollingResponse = await axios.get(pollingEndpoint, { headers });
      transcriptionResult = pollingResponse.data;

      if (transcriptionResult.status === 'completed') {
        console.log('Transcription completed successfully.');
        break;
      } else if (transcriptionResult.status === 'error') {
        throw new Error(`Transcription failed: ${transcriptionResult.error}`);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }

    return NextResponse.json({ text: transcriptionResult.text });
  } catch (error: any) {
    console.error('Transcription error:', error);
    return NextResponse.json({ error: error.message || 'Failed to transcribe audio.' }, { status: 500 });
  }
}