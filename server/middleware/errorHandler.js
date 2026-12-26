// One place that turns any thrown error into a clean JSON response.
export default function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === 'CastError' ? `Invalid ${e.path}` : e.message))
      .join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID or value';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Resume must be 5 MB or smaller' : 'Invalid upload';
  }

  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }
  res.status(status).json({ success: false, message });
}
