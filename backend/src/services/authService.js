import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import validator from "validator";
import { User } from "../models/User.js";

function jwtSecret() {
  return process.env.JWT_SECRET || "change-this-in-env";
}

export function validatePasswordStrength(password) {
  if (!password || password.length < 10) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  return hasUpper && hasLower && hasNumber && hasSpecial;
}

export async function createUser({ email, password, name }) {
  if (!validator.isEmail(email || "")) {
    throw new Error("Invalid email address.");
  }
  if (!validatePasswordStrength(password)) {
    throw new Error(
      "Password must be at least 10 characters and include uppercase, lowercase, number, and special character."
    );
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail }).lean();
  if (exists) throw new Error("Email is already registered.");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    email: normalizedEmail,
    name: String(name || "").trim() || "User",
    passwordHash,
  });
  return { id: user._id.toString(), email: user.email, name: user.name };
}

export async function verifyUser({ email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return null;
  const ok = await bcrypt.compare(password || "", user.passwordHash || "");
  if (!ok) return null;
  return { id: user._id.toString(), email: user.email, name: user.name };
}

export function createToken(payload) {
  return jwt.sign(payload, jwtSecret(), { expiresIn: "7d" });
}

export function verifyToken(token) {
  return jwt.verify(token, jwtSecret());
}

export async function createResetToken(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return null;
  const token = crypto.randomBytes(24).toString("hex");
  user.resetToken = {
    tokenHash: crypto.createHash("sha256").update(token).digest("hex"),
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  };
  await user.save();
  return token;
}

export async function resetPassword({ token, newPassword }) {
  if (!validatePasswordStrength(newPassword)) {
    throw new Error("New password is not strong enough.");
  }
  const tokenHash = crypto.createHash("sha256").update(String(token || "")).digest("hex");
  const user = await User.findOne({
    "resetToken.tokenHash": tokenHash,
    "resetToken.expiresAt": { $gt: new Date() },
  });
  if (!user) {
    throw new Error("Reset token is invalid or expired.");
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.resetToken = null;
  await user.save();
}
