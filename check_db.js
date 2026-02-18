const mongoose = require('mongoose');
const User = require('./backend/models/User');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const customers = await User.find({ role: 'customer' });
        const admins = await User.find({ role: 'admin' });

        console.log(`Admins found: ${admins.length}`);
        console.log(`Customers found: ${customers.length}`);

        if (customers.length > 0) {
            console.log('Sample Customer:', customers[0]);
        } else {
            console.log('No customers found. This explains why the list is empty.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDB();
