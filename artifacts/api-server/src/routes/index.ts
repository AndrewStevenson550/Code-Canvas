import { Router, type IRouter } from "express";
import healthRouter from "./health";
import filesRouter from "./files";
import gitRouter from "./git";
import terminalRouter from "./terminal";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/files", filesRouter);
router.use("/git", gitRouter);
router.use("/terminal", terminalRouter);

export default router;
