import mongoose from 'mongoose';
import { DB_NAME } from './constants.config.js';

async function connectDB() {
    const connection = await mongoose.connect(
        `${process.env.MONGODB_URI}/${DB_NAME}`
    );
    console.log('[DB Connected] Collection name:', connection.connection.name);
}

export default connectDB;
