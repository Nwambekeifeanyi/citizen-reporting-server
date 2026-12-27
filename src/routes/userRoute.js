import { Router } from "express";
import { checkUser, checkUserLogout } from "../middlewares/authMiddleware.js";
import userCont from "../controllers/userCont.js";
import cloudUpload from "../helpers/cloudUpload.js";

const router = Router();

router.get("/", checkUser, userCont.getHome);
router.post('/report', cloudUpload, userCont.reportIncident);


export default router;
