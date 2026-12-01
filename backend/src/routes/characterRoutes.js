import { Router } from "express";
import { listCharacters, createCharacter, updateCharacter, deleteCharacter } from "../controllers/characterController.js";
const router = Router();
router.get("/", listCharacters);
router.post("/", createCharacter);
router.patch("/:id", updateCharacter);
router.delete("/:id", deleteCharacter);
export default router;
