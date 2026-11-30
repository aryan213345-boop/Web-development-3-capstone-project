import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Please login first");
  }

  try {
    req.user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch (error) {
    res.status(401);
    throw new Error("Token expired or invalid");
  }

  next();
};

export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error("You are not allowed to do this");
    }
    next();
  };
};
