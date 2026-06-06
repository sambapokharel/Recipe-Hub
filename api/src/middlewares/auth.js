import jwt from "../utils/jwt.js";

const auth = async (req, res, next) => {
  let authToken;

  // 1. Check Authorization header first (Bearer token)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    authToken = authHeader.split(" ")[1];
  }

  // 2. Fall back to cookie (use cookie-parser's req.cookies — not manual string split)
  if (!authToken && req.cookies && req.cookies.authToken) {
    authToken = req.cookies.authToken;
  }

  if (!authToken) {
    return res.status(401).json({ message: "Authentication required. Please log in." });
  }

  try {
    const data = await jwt.verifyJwt(authToken);
    req.user = data;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
};

export default auth;

