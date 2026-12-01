
import { Router } from "express";
import {
  getMyLicenses,
  purchaseLicense,
  activateLicense
} from "../controllers/licenseController.js";

const router = Router();

router.get("/me", getMyLicenses);
router.post("/purchase", purchaseLicense);
router.post("/activate", activateLicense);

export default router;
