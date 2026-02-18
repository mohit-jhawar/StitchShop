const API_URL = 'http://localhost:5173/api';

const debugBackend = async () => {
    try {
        // 1. Health Check
        console.log('Checking Health...');
        try {
            const healthRes = await fetch(`${API_URL}/health`);
            const healthData = await healthRes.json();
            console.log('Health:', healthData);
        } catch (e) {
            console.error('Health Check Failed:', e.message);
        }

        // 2. Login
        console.log('\nLogging in...');
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@stitchshop.com',
                password: 'admin123'
            })
        });

        if (!loginRes.ok) {
            const err = await loginRes.text();
            throw new Error(`Login Failed: ${loginRes.status} ${err}`);
        }

        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('Login Successful, Token:', token ? 'Yes' : 'No');

        // 3. Get Customers
        console.log('\nFetching Customers...');
        const customersRes = await fetch(`${API_URL}/customers`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Customers Status:', customersRes.status);
        const customersData = await customersRes.json();
        console.log('Customers Data:', customersData);

    } catch (error) {
        console.error('Debug Error:', error.message);
    }
};

debugBackend();
