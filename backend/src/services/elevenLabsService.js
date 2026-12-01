
const base = "https://api.elevenlabs.io/v1";

function apiKey() {
  if (!process.env.ELEVENLABS_API_KEY) {
    throw new Error("Thiếu ELEVENLABS_API_KEY trong backend/.env");
  }
  return process.env.ELEVENLABS_API_KEY;
}

function validateSpeech({ voiceId, text }) {
  if (!voiceId) throw new Error("Chưa chọn voiceId ElevenLabs");
  if (!text || typeof text !== "string" || text.length > 4500) {
    throw new Error("Văn bản phải có từ 1 đến 4500 ký tự");
  }
}

async function requestSpeech({ voiceId, text, modelId, outputFormat }) {
  validateSpeech({ voiceId, text });

  const response = await fetch(
    `${base}/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${outputFormat}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey(),
        "Content-Type": "application/json",
        Accept: outputFormat.startsWith("pcm_") ? "audio/pcm" : "audio/mpeg"
      },
      body: JSON.stringify({
        text,
        model_id:
          modelId ||
          process.env.ELEVENLABS_TTS_MODEL ||
          "eleven_flash_v2_5",
        language_code: "vi",
        voice_settings: {
          stability: 0.48,
          similarity_boost: 0.78,
          style: 0.35,
          use_speaker_boost: true
        }
      })
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`ElevenLabs TTS error: ${response.status} ${detail}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

// Âm thanh MP3 dùng để nghe thử trên website.
export async function synthesize({ voiceId, text, modelId }) {
  return requestSpeech({
    voiceId,
    text,
    modelId,
    outputFormat: "mp3_44100_128"
  });
}

// Âm thanh PCM 24 kHz dùng cho LiveAvatar LITE.
export async function synthesizePcm({ voiceId, text, modelId }) {
  return requestSpeech({
    voiceId,
    text,
    modelId,
    outputFormat: "pcm_24000"
  });
}

export async function listVoices() {
  const response = await fetch(`${base}/voices`, {
    headers: { "xi-api-key": apiKey() }
  });

  if (!response.ok) {
    throw new Error(
      `ElevenLabs voices error: ${response.status} ${await response.text()}`
    );
  }

  const data = await response.json();

  return (data.voices || []).map(voice => ({
    voiceId: voice.voice_id,
    name: voice.name,
    category: voice.category || "",
    previewUrl: voice.preview_url || "",
    labels: voice.labels || {}
  }));
}
