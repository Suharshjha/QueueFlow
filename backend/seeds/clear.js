import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Queue from '../src/models/Queue.js';
import Token from '../src/models/Token.js';

dotenv.config();

const clearData = async () => {
  try {
    const connUri = process.env.MONGODB_URI;
    if (!connUri) {
      console.error('Error: MONGODB_URI is not defined in the environment variables.');
      process.exit(1);
    }
    console.log('Connecting to database to clear data...');
    await mongoose.connect(connUri);

    console.log('Clearing all collections...');
    const usersDeleted = await User.deleteMany({});
    const queuesDeleted = await Queue.deleteMany({});
    const tokensDeleted = await Token.deleteMany({});

    console.log(`Successfully cleared database:`);
    console.log(`- Deleted ${usersDeleted.deletedCount} users`);
    console.log(`- Deleted ${queuesDeleted.deletedCount} queues`);
    console.log(`- Deleted ${tokensDeleted.deletedCount} tokens`);

    await mongoose.disconnect();
    console.log('Disconnected from database.');
    process.exit(0);
  } catch (error) {
    console.error('Clearing database failed 💥', error);
    process.exit(1);
  }
};

clearData();
