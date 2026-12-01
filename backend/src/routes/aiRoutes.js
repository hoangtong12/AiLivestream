
import { Router } from "express";
import {
  generate,
  voices,
  speak,
  speakPcm,
  avatar
} from "../controllers/aiController.js";
import { requireLicense } from "../middleware/requireLicense.js";

const router = Router();

// Danh sách giọng nói vẫn được xem miễn phí
router.get("/voices", voices);

// Các tính năng sử dụng AI bắt buộc có bản quyền
router.post("/generate", requireLicense, generate);
router.post("/speak", requireLicense, speak);
router.post("/speak-pcm", requireLicense, speakPcm);
router.post("/avatar", requireLicense, avatar);

export default router;
