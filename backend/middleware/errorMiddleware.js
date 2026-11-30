export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error("Route not found: " + req.originalUrl));
};

export const errorHandler = (err, req, res, next) => {
  let status = res.statusCode >= 400 ? res.statusCode : 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid value for " + err.path;
  }

  if (err.code === 11000) {
    status = 400;
    message = "This record already exists";
  }

  res.status(status).json({ message });
};
