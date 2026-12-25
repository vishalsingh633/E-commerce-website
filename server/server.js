import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import connect from './config/db.js';
import routes from './routes/index.js';
const { CLIENT_URL, JWT_SECRET, PORT = 5000 } = process.env;
if (!JWT_SECRET || !CLIENT_URL) throw new Error('Set JWT_SECRET and CLIENT_URL');
const app = express();
app.set('trust proxy', 1);
app.use(helmet(), cors({ origin: CLIENT_URL, credentials: true }), express.json(), cookieParser());
app.use((req, res, next) => { // CSRF guard for cookie auth
  if (req.method !== 'GET' && req.headers.origin && req.headers.origin !== CLIENT_URL)
    return res.status(403).json({ message: 'Origin not allowed' });
  req.body ??= {};
  next();
});
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  const status = err.status || (['ValidationError', 'CastError'].includes(err.name) ? 400 : err.code === 11000 ? 409 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Server error' : err.code === 11000 ? 'Already exists' : err.message });
});
await connect();
app.listen(PORT, () => console.log(`API on port ${PORT}`));
