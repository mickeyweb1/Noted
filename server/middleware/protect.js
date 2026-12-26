
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const createAuthError = (message) => {
  const error = new Error(message);
  error.status = 401;
  return error;
};

// Protect routes using JWT authentication.
export const protect = async (req, res, next) => {
  const authorizationHeader = Object.entries(req.headers || {}).find(
    ([name]) => name.toLowerCase() === "authorization"
  )?.[1];

  const tokenMatch = String(authorizationHeader || "")
    .trim()
    .match(/^Bearer\s+(\S+)$/i);

  const token = tokenMatch?.[1];

  // 1. Reject requests without a valid Bearer header.
  if (!token) {
    return next(
      createAuthError("Not authorized, no token provided")
    );
  }

  // 2. Verify the JWT separately from the database lookup.
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(
      createAuthError("Not authorized, token invalid or expired")
    );
  }

  // 3. Reject tokens that don't contain a valid user ID claim.
  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.id !== "string" ||
    !decoded.id.trim()
  ) {
    return next(
      createAuthError("Not authorized, invalid token payload")
    );
  }

  // 4. Look up the user. Database errors must reach the
  // central error handler instead of being converted to 401.
  let user;

  try {
    user = await User.findById(decoded.id).select("-password");
  } catch (error) {
    return next(error);
  }

  // 5. A deleted user cannot continue using an old JWT.
  if (!user) {
    return next(
      createAuthError("Not authorized, user no longer exists")
    );
  }

  // 6. Authentication successful.
  req.user = user;

  return next();
};
