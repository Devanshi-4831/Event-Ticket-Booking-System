export function notFound(_req, res) {
  res.status(404).json({ message: 'API route not found.' });
}
