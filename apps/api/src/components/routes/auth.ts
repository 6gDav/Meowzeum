import { Hono } from "hono";
import limiter from "../middlewares/rateLimiter";
import { registerUser } from "../auth/registration";
import { loginUser } from "../auth/login";
import { getMe } from "../auth/authme";
import { clearSessionResponse } from "../auth/logout";
import { updateProfile } from "../auth/changeUserDatas";
import { deleteProfile } from "../auth/deleteAccount";

const authRouter = new Hono();

authRouter.post("/auth/registration", limiter(5), registerUser);
authRouter.post("/auth/login", limiter(5), loginUser);
authRouter.get("/auth/me", limiter(5), getMe)
authRouter.post("/auth/logout", limiter(5), clearSessionResponse)
authRouter.patch("/auth/profileChange", limiter(5), updateProfile)
authRouter.delete("/auth/profileDelete", limiter(5), deleteProfile)

export default authRouter;