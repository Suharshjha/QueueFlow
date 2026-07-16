import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Queue from '../src/models/Queue.js';
import Token from '../src/models/Token.js';

dotenv.config();

const managers = [
  {
    name: 'Suhail Ahmed',
    email: 'manager@qflow.com',
    password: 'password123', // Pre-save hook hashes this
  },
  {
    name: 'Sarah Connor',
    email: 'sarah.c@qflow.com',
    password: 'password123',
  },
];

const seedData = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/queue_db';
    console.log('Connecting to database for seeding...');
    await mongoose.connect(connUri);

    console.log('Cleaning collections...');
    await User.deleteMany({});
    await Queue.deleteMany({});
    await Token.deleteMany({});

    console.log('Inserting managers...');
    const createdManagers = await User.create(managers);
    const mainManager = createdManagers[0];

    console.log('Inserting queues...');
    const queues = [
      { name: 'Support & Helpdesk', manager: mainManager._id, status: 'active' },
      { name: 'Accounts & Billing', manager: mainManager._id, status: 'active' },
      { name: 'Technical Consultation', manager: mainManager._id, status: 'paused' },
    ];
    const createdQueues = await Queue.create(queues);

    console.log('Inserting realistic tokens...');
    
    // Support Queue Seeding
    const supportQueue = createdQueues[0];
    const now = new Date();

    const supportTokens = [
      // 3 Completed tokens
      {
        tokenNumber: 1,
        customerName: 'Aarav Mehta',
        queue: supportQueue._id,
        status: 'completed',
        sequenceOrder: 1,
        createdAt: new Date(now.getTime() - 120 * 60 * 1000), // 2 hours ago
        servedAt: new Date(now.getTime() - 105 * 60 * 1000),  // Waited 15 mins
      },
      {
        tokenNumber: 2,
        customerName: 'Jane Smith',
        queue: supportQueue._id,
        status: 'completed',
        sequenceOrder: 2,
        createdAt: new Date(now.getTime() - 90 * 60 * 1000),  // 1.5 hours ago
        servedAt: new Date(now.getTime() - 82 * 60 * 1000),   // Waited 8 mins
      },
      {
        tokenNumber: 3,
        customerName: 'Michael Chang',
        queue: supportQueue._id,
        status: 'completed',
        sequenceOrder: 3,
        createdAt: new Date(now.getTime() - 60 * 60 * 1000),  // 1 hour ago
        servedAt: new Date(now.getTime() - 48 * 60 * 1000),   // Waited 12 mins
      },
      // 1 Cancelled token
      {
        tokenNumber: 4,
        customerName: 'Emily Watson',
        queue: supportQueue._id,
        status: 'cancelled',
        sequenceOrder: 4,
        createdAt: new Date(now.getTime() - 45 * 60 * 1000),
        cancelledAt: new Date(now.getTime() - 40 * 60 * 1000),
      },
      // 1 Serving token
      {
        tokenNumber: 5,
        customerName: 'Elena Rostova',
        queue: supportQueue._id,
        status: 'serving',
        sequenceOrder: 5,
        createdAt: new Date(now.getTime() - 30 * 60 * 1000),
        servedAt: new Date(now.getTime() - 5 * 60 * 1000),    // Waited 25 mins, serving now
      },
      // 3 Waiting tokens
      {
        tokenNumber: 6,
        customerName: 'Marcus Aurelius',
        queue: supportQueue._id,
        status: 'waiting',
        sequenceOrder: 6,
        createdAt: new Date(now.getTime() - 15 * 60 * 1000),
        estimatedWait: 0, // Will be computed dynamically, but set mock values
      },
      {
        tokenNumber: 7,
        customerName: 'David Kim',
        queue: supportQueue._id,
        status: 'waiting',
        sequenceOrder: 7,
        createdAt: new Date(now.getTime() - 10 * 60 * 1000),
        estimatedWait: 10,
      },
      {
        tokenNumber: 8,
        customerName: 'Sofia Vergara',
        queue: supportQueue._id,
        status: 'waiting',
        sequenceOrder: 8,
        createdAt: new Date(now.getTime() - 2 * 60 * 1000),
        estimatedWait: 20,
      },
    ];

    // Billing Queue Seeding
    const billingQueue = createdQueues[1];
    const billingTokens = [
      {
        tokenNumber: 1,
        customerName: 'Bruce Wayne',
        queue: billingQueue._id,
        status: 'completed',
        sequenceOrder: 1,
        createdAt: new Date(now.getTime() - 50 * 60 * 1000),
        servedAt: new Date(now.getTime() - 45 * 60 * 1000), // 5 min wait
      },
      {
        tokenNumber: 2,
        customerName: 'Selina Kyle',
        queue: billingQueue._id,
        status: 'serving',
        sequenceOrder: 2,
        createdAt: new Date(now.getTime() - 10 * 60 * 1000),
        servedAt: new Date(now.getTime() - 2 * 60 * 1000),
      },
      {
        tokenNumber: 3,
        customerName: 'Clark Kent',
        queue: billingQueue._id,
        status: 'waiting',
        sequenceOrder: 3,
        createdAt: new Date(now.getTime() - 1 * 60 * 1000),
        estimatedWait: 0,
      },
    ];

    await Token.create([...supportTokens, ...billingTokens]);

    console.log('==========================================');
    console.log('SEED DATA INSERTED SUCCESSFULLY 🎉');
    console.log('==========================================');
    console.log('You can login with the following credentials:');
    console.log(`Email:    ${mainManager.email}`);
    console.log(`Password: password123`);
    console.log('==========================================');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed 💥', error);
    process.exit(1);
  }
};

seedData();
