import { verifyToken } from "../services/authService.js";

export function requireAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const cookieToken = req.cookies?.auth_token;
  const token = bearer || cookieToken;

  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session." });
  }
}
