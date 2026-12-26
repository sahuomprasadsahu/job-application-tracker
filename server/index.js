// Entry point: load settings, connect to MongoDB, then start listening.
import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Set JWT_SECRET (32+ characters) in server/.env');
  process.exit(1);
}

await connectDB(process.env.MONGO_URI);
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
