import { Router } from "express";
import authCont from "../controllers/authCont.js";

const router = Router();


router.post("/user-login", authCont.userLogin);
router.post("/registration", authCont.userRegistration);

// 
export default router;
