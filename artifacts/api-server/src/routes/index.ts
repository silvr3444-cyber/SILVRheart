import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profilesRouter from "./profiles";
import matchingRouter from "./matching";
import messagesRouter from "./messages";
import feedRouter from "./feed";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profilesRouter);
router.use(matchingRouter);
router.use(messagesRouter);
router.use(feedRouter);

export default router;
