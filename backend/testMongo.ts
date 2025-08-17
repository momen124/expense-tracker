// testMongo.ts
import mongoose from 'mongoose';

async function testConnection() {
  try {
    await mongoose.connect('mongodb://localhost:27017/expense-tracker', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    } as mongoose.ConnectOptions);
    console.log('MongoDB connected');
    await mongoose.disconnect();
  } catch (error) {
    console.error('MongoDB error:', error);
  }
}

testConnection();