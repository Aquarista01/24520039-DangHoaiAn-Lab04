export function requireSession(req, res, next) {
  const token = req.get('X-Session') || '';
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) {
    return res
      .status(400)
      .json({ error: 'A valid browser session is required.' });
  }
  req.sessionId = token;
  next();
}
