import multer from 'multer';

/** Bọc handler async để lỗi được chuyển tới errorHandler */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Ảnh vượt quá 5MB' : err.message;
    return res.status(400).json({ error: msg });
  }
  const status = err.status || 500;
  // HttpError là lỗi chủ động (thông báo viết sẵn cho người dùng) → giữ nguyên; lỗi bất ngờ → ẩn chi tiết
  const known = err instanceof HttpError;
  if (status >= 500 && !known) console.error('[error]', err.message, err.details || '');
  res.status(status).json({ error: status >= 500 && !known ? 'Lỗi máy chủ, vui lòng thử lại' : err.message });
}
