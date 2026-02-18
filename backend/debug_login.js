const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./backend/models/User');

// Load environment variables
dotenv.config({ path: './backend/.env' });

const debugLogin = async () => {
    console.log('--- STARTING DEBUG SCRIPT ---');
    console.log('1. Checking Environment Variables');
    if (!process.env.MONGO_URI) {
        console.error('ERROR: MONGO_URI is missing!');
        process.exit(1);
    }
    console.log('MONGO_URI found (hidden)');

    console.log('2. Connecting to MongoDB');
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected Successfully');
    } catch (err) {
        console.error('ERROR: MongoDB Connection Failed', err);
        process.exit(1);
    }

    console.log('3. Searching for User (email: arun@stitchshop.com)');
    // Assuming the user is using this email, or I'll try to find any first admin
    try {
        // List all users to see what's there
        const count = await User.countDocuments();
        console.log(`Total Users in DB: ${count}`);

        if (count === 0) {
            console.log('WARINING: No users found in database!');
        }

        const email = 'arun@stitchshop.com'; // Try common email or just pick first
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            console.log(`User with email ${email} not found.`);
            // Try to find ANY user
            const anyUser = await User.findOne().select('+password');
            if (anyUser) {
                console.log(`Found another user: ${anyUser.email}`);
            }
        } else {
            console.log(`User found: ${user.email}, Role: ${user.role}`);
            console.log('4. Testing Password Comparison');
            // Test with a dummy password since I don't know the real one
            // But verifying method exists is enough
            if (typeof user.comparePassword === 'function') {
                console.log('comparePassword method exists method on user document.');
            } else {
                console.error('ERROR: comparePassword method MISSING on user document!');
            }
        }

    } catch (err) {
        console.error('ERROR during User operations:', err);
    } finally {
        console.log('--- FINISHED DEBUG SCRIPT ---');
        mongoose.connection.close();
    }
};

debugLogin();
