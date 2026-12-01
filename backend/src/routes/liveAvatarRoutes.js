
import { Router } from "express";
import { createLiveAvatarToken } from "../controllers/liveAvatarController.js";
import { requireLicense } from "../middleware/requireLicense.js";

const router = Router();

router.post("/token", requireLicense, createLiveAvatarToken);

export default router;
