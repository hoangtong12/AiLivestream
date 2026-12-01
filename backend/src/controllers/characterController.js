
import Character from "../models/Character.js";

const allowedFields = [
  "name",
  "description",
  "persona",
  "language",
  "voiceId",
  "voiceName",
  "avatarUrl",
  "backgroundUrl",
  "liveAvatarId",
  "visualPrompt",
  "mode",
  "isActive"
];

export async function listCharacters(req, res) {
  const items = await Character.find({
    workspaceId: req.workspace._id
  }).sort({ createdAt: -1 });

  res.json({ items });
}

export async function createCharacter(req, res) {
  const {
    name,
    description,
    persona,
    language,
    voiceId,
    voiceName,
    avatarUrl,
    backgroundUrl,
    liveAvatarId,
    visualPrompt,
    mode
  } = req.body;

  if (!String(name || "").trim()) {
    return res.status(400).json({
      message: "Tên nhân vật là bắt buộc"
    });
  }

  const item = await Character.create({
    workspaceId: req.workspace._id,
    name: String(name).trim(),
    description,
    persona,
    language,
    voiceId,
    voiceName,
    avatarUrl,
    backgroundUrl,
    liveAvatarId,
    visualPrompt,
    mode
  });

  res.status(201).json({ item });
}

export async function updateCharacter(req, res) {
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (updates.name !== undefined) {
    updates.name = String(updates.name).trim();

    if (!updates.name) {
      return res.status(400).json({
        message: "Tên nhân vật không được để trống"
      });
    }
  }

  const item = await Character.findOneAndUpdate(
    {
      _id: req.params.id,
      workspaceId: req.workspace._id
    },
    { $set: updates },
    {
      new: true,
      runValidators: true
    }
  );

  if (!item) {
    return res.status(404).json({
      message: "Không tìm thấy nhân vật"
    });
  }

  res.json({ item });
}

export async function deleteCharacter(req, res) {
  const item = await Character.findOneAndDelete({
    _id: req.params.id,
    workspaceId: req.workspace._id
  });

  if (!item) {
    return res.status(404).json({
      message: "Không tìm thấy nhân vật"
    });
  }

  res.json({ success: true });
}
