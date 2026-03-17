import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import settingsRouter from "./settings";
import authRouter from "./auth";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(menuRouter);
router.use(ordersRouter);
router.use(settingsRouter);
router.use(authRouter);
router.use(storageRouter);

export default router;
