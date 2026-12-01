import Character from "../models/Character.js";
import LiveSession from "../models/LiveSession.js";
import { generateLiveTurn, generateAvatarImage } from "../services/openaiService.js";
import { listVoices, synthesize } from "../services/elevenLabsService.js";

export async function generate(req, res) {
  const { characterId, mode, comments, products, goal, sessionId } = req.body;
  const character = await Character.findOne({ _id: characterId, workspaceId: req.workspace._id });
  if (!character) return res.status(404).json({ message: "Không tìm thấy nhân vật AI" });
  let session = null;
  if (sessionId) session = await LiveSession.findOne({ _id: sessionId, workspaceId: req.workspace._id });
  const result = await generateLiveTurn({
    mode: mode || character.mode, character, session,
    comments: Array.isArray(comments) ? comments : [],
    products: Array.isArray(products) ? products.slice(0, 50) : [],
    userGoal: goal || ""
  });
  if (session) {
    session.continuity = result.continuity;
    await session.save();
  }
  res.json({ result });
}

export async function voices(req, res) {
  res.json({ items: await listVoices() });
}

export async function speak(req, res) {
  const { voiceId, text } = req.body;
  const audio = await synthesize({ voiceId, text });
  res.set({ "Content-Type": "audio/mpeg", "Content-Length": audio.length, "Cache-Control": "no-store" });
  res.send(audio);
}

export async function avatar(req, res) {
  const prompt = String(req.body.prompt || "").trim();
  if (prompt.length < 20) return res.status(400).json({ message: "Mô tả nhân vật cần ít nhất 20 ký tự" });
  const imageDataUrl = await generateAvatarImage({ prompt });
  res.json({ imageDataUrl, note: "Ảnh tĩnh AI; chưa phải avatar video chuyển động." });
}

export async function speakPcm(req, res) {
  const { voiceId, text } = req.body;

  const audio = await synthesizePcm({ voiceId, text });

  res.set({
    "Content-Type": "audio/pcm",
    "Content-Length": audio.length,
    "X-Audio-Sample-Rate": "24000",
    "X-Audio-Bit-Depth": "16",
    "X-Audio-Channels": "1",
    "Cache-Control": "no-store"
  });

  res.send(audio);
}
