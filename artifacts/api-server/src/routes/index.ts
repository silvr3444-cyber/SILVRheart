import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profilesRouter from "./profiles";
import matchingRouter from "./matching";
import messagesRouter from "./messages";
import feedRouter from "./feed";
import squadsRouter from "./squads";
import eventsRouter from "./events";
import roomsRouter from "./rooms";
import marketplaceRouter from "./marketplace";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profilesRouter);
router.use(matchingRouter);
router.use(messagesRouter);
router.use(feedRouter);
router.use(squadsRouter);
router.use(eventsRouter);
router.use(roomsRouter);
router.use(marketplaceRouter);

export default router;
