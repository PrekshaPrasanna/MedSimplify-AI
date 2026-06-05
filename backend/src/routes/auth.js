import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.js";
import {
  createResetToken,
  createToken,
  createUser,
  resetPassword,
  verifyUser,
} from "../services/authService.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const authRouter = Router();
authRouter.use(authLimiter);

authRouter.post("/signup", async (req, res, next) => {
  try {
    const user = await createUser(req.body);
    const token = createToken(user);
    res.cookie("auth_token", token, cookieOptions);
    res.json({ user, token });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const user = await verifyUser(req.body);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const token = createToken(user);
    res.cookie("auth_token", token, cookieOptions);
    res.json({ user, token });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("auth_token", cookieOptions);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

authRouter.post("/forgot-password", async (req, res, next) => {
  try {
    const token = await createResetToken(req.body.email);
    // For demo/local environments, return token. Replace with email delivery in production.
    res.json({
      ok: true,
      message: "If this email exists, a reset token has been generated.",
      resetToken: token || undefined,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/reset-password", async (req, res, next) => {
  try {
    await resetPassword(req.body);
    res.json({ ok: true, message: "Password reset successfully." });
  } catch (error) {
    next(error);
  }
});
