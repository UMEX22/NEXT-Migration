import { Router, type IRouter } from "express";
import healthRouter from "./health";
import nextStoreRouter from "./next-store";

const router: IRouter = Router();

router.use(healthRouter);
router.use(nextStoreRouter);

export default router;
