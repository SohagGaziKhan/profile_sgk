export const sendSuccess = (res, { data = null, message = 'Operation completed successfully', meta, status = 200 } = {}) => {
  const body = { success: true, message, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
};

export const sendCreated = (res, data, message = 'Resource created successfully') =>
  sendSuccess(res, { data, message, status: 201 });

export const sendError = (res, { status = 500, message = 'Request failed', errors = [] } = {}) =>
  res.status(status).json({ success: false, message, errors });
