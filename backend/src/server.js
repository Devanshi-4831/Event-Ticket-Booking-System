import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

connectDB()
  .then(() => {
    app.listen(env.port, () => {
      console.log(`ShowSpot API listening on http://localhost:${env.port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
