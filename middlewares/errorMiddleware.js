import AppError from "../utils/appError.js";
import logger from "../utils/logger.js";

const normalizeError = (err) => {
  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
  error.message = err.message;

  if (err.name === "CastError") {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  } else if (err.code === 11000) {
    const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0] ?? "value";
    error = new AppError(`Duplicate field value: ${value}. Please use another value!`, 400);
  } else if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((el) => el.message).join(". ");
    error = new AppError(`Invalid input data. ${messages}`, 400);
  } else if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid token. Please log in again!", 401);
  } else if (err.name === "TokenExpiredError") {
    error = new AppError("Your token has expired! Please log in again.", 401);
  }

  return error;
};

const globalErrorHandler = (err, req, res, _next) => {
  const error = normalizeError(err);
  error.statusCode = error.statusCode || 500;
  error.status = error.status || "error";

  if (process.env.NODE_ENV === "development") {
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
      stack: error.stack,
      error,
    });
  }

  if (error.isOperational) {
    return res.status(error.statusCode).json({ status: error.status, message: error.message });
  }

  logger.error(`Unhandled error: ${error.message}`, { stack: error.stack });
  return res.status(500).json({ status: "error", message: "Something went very wrong!" });
};

export default globalErrorHandler;