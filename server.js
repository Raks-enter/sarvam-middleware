const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());
app.use(express.raw({ type: 'audio/*', limit: '10mb' }));

const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

// Custom TTS endpoint — Vapi sends text, we return Ishita's audio
app.post('/tts', async (req, res) => {
  const { text } = req.body;

  try {
    const response = await axios.post(
      'https://api.sarvam.ai/text-to-speech/stream',
      {
        text: text,
        target_language_code: 'te-IN',
        speaker: 'ishita',
        model: 'bulbul:v3',
        pace: 0.9,
        speech_sample_rate: 8000,
        output_audio_codec: 'mp3',
        enable_preprocessing: true
      },
      {
        headers: {
          'api-subscription-key': SARVAM_API_KEY,
          'Content-Type': 'application/json'
        },
        responseType: 'stream'
      }
    );

    res.set('Content-Type', 'audio/mpeg');
    response.data.pipe(res);

  } catch (error) {
    console.error('TTS error:', error.message);
    res.status(500).json({ error: 'TTS failed' });
  }
});

// Custom STT endpoint — Vapi sends audio, Sarvam transcribes Telugu
app.post('/stt', async (req, res) => {
  try {
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', req.body, {
      filename: 'audio.wav',
      contentType: 'audio/wav'
    });
    formData.append('language_code', 'te-IN');
    formData.append('model', 'saaras:v2');

    const response = await axios.post(
      'https://api.sarvam.ai/speech-to-text',
      formData,
      {
        headers: {
          'api-subscription-key': SARVAM_API_KEY,
          ...formData.getHeaders()
        }
      }
    );

    res.json({ transcript: response.data.transcript });

  } catch (error) {
    console.error('STT error:', error.message);
    res.status(500).json({ error: 'STT failed' });
  }
});

app.listen(3000, () => console.log('Middleware running on port 3000'));