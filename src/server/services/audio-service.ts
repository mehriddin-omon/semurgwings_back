import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  { auth: { persistSession: false } },
);

// In-memory cache for the current process lifetime
const audioCache = new Map<string, { url: string; hash: string }>();

export async function generateAudio(text: string, voiceId: string, level: string) {
  const hash = crypto.createHash('sha256').update(`${voiceId}:${level}:${text}`).digest('hex');

  const cached = audioCache.get(hash);
  if (cached) return cached;

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set');

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_monolingual_v1',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`ElevenLabs API error: ${response.status} ${err}`);
  }

  const audioBuffer = await response.arrayBuffer();
  const path = `audio/${hash}.mp3`;

  const { error } = await supabaseAdmin.storage
    .from('audio')
    .upload(path, Buffer.from(audioBuffer), { contentType: 'audio/mpeg', upsert: true });

  if (error) throw new Error(`Supabase upload error: ${error.message}`);

  const url = supabaseAdmin.storage.from('audio').getPublicUrl(path).data.publicUrl;
  const result = { url, hash };
  audioCache.set(hash, result);
  return result;
}

export async function uploadAudioAsset(path: string, audioBuffer: ArrayBuffer) {
  const { error } = await supabaseAdmin.storage
    .from('audio')
    .upload(path, Buffer.from(audioBuffer), { contentType: 'audio/mpeg', upsert: true });

  if (error) throw new Error(error.message);

  return supabaseAdmin.storage.from('audio').getPublicUrl(path).data.publicUrl;
}

export async function batchGenerateAudio(
  items: Array<{ text: string; voiceId: string; level: string }>,
) {
  const results: Array<{ url: string; hash: string }> = [];
  for (const item of items) {
    const result = await generateAudio(item.text, item.voiceId, item.level);
    results.push(result);
  }
  return results;
}
