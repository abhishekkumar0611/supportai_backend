import crypto from "crypto";

// Generate a secure random token
export const generateToken = (bytes = 64) => {
  return crypto.randomBytes(bytes).toString("hex");
};

// Specifically generate refresh tokens
export const generateRefreshToken = () => {
  return generateToken(64);
};

// Hash tokens before storing in MongoDB
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};