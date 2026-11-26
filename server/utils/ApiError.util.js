export class ApiError extends Error {
  constructor(statusCode, message, errors = [], { code, expose = true } = {}) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.code = code;
    this.expose = expose && statusCode < 500;
    Error.captureStackTrace?.(this, ApiError);
  }

  static badRequest(msg = 'Bad request', errors) { return new ApiError(400, msg, errors); }
  static unauthorized(msg = 'Authentication required') { return new ApiError(401, msg); }
  static forbidden(msg = 'You do not have permission to perform this action') { return new ApiError(403, msg); }
  static notFound(msg = 'Resource not found') { return new ApiError(404, msg); }
  static conflict(msg = 'Conflict', errors) { return new ApiError(409, msg, errors); }
  static unprocessable(msg = 'Validation failed', errors) { return new ApiError(422, msg, errors); }
  static tooMany(msg = 'Too many requests') { return new ApiError(429, msg); }
  static internal(msg = 'Internal server error') { return new ApiError(500, msg, [], { expose: false }); }
}

export default ApiError;
