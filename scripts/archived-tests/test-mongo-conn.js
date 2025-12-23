import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

(async () => {
  try {
    const uri = process.env.MONGO_URI;
    console.log('Using MONGO_URI from .env (first 60 chars shown for safety):', uri ? uri.slice(0, 60) + (uri.length > 60 ? '...' : '') : 'NOT SET');
    if (!uri) {
      console.error('MONGO_URI is not set in environment. Copy .env.example -> .env and set MONGO_URI.');
      process.exit(2);
    }

    await mongoose.connect(uri);
    console.log('Mongoose connected successfully');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Mongoose connection error (full error object):');
    console.error(err);
    if (err && err.stack) console.error('\nStack trace:\n', err.stack);
    process.exit(1);
  }
})();
