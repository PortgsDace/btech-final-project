const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function testConnection() {
    try {
        console.log('--- Testing MongoDB Atlas Connection ---');
        console.log('URI:', process.env.MONGODB_URI ? 'URI found in .env' : 'URI NOT FOUND');
        
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined in .env');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Success: Connected to MongoDB Atlas!');
        
        // List collections to prove we are in
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Existing Collections:', collections.map(c => c.name).join(', ') || 'None (New DB)');

        await mongoose.disconnect();
        console.log('--- Disconnected ---');
    } catch (err) {
        console.error('❌ Connection Failed:', err.message);
    }
}

testConnection();
