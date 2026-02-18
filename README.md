# Stitch Shop App

A full-stack blouse stitching shop management application with role-based access control for Admin and Customer users.

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB, JWT Authentication
- **Frontend:** React.js (Vite), TailwindCSS, Recharts
- **Image Upload:** Cloudinary
- **Authentication:** JWT + bcrypt

## Project Structure

```
StitchShop/
├── backend/
│   ├── config/          # DB & Cloudinary config
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth & role middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── server.js        # Entry point
│   └── seed.js          # Admin user seeder
├── frontend/
│   └── src/
│       ├── components/  # Reusable components
│       ├── context/     # Auth context
│       ├── layouts/     # Admin & Customer layouts
│       ├── pages/       # All page components
│       └── services/    # API service (Axios)
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- Cloudinary account (free tier works)

### 1. Clone & Install

```bash
# Backend
cd backend
cp .env.example .env    # Edit with your values
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Edit `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/stitchshop
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

### 3. Seed Admin User

```bash
cd backend
npm run seed
```

This creates an admin account:
- **Email:** admin@stitchshop.com
- **Password:** admin123

### 4. Run the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## Roles

| Feature | Admin | Customer |
|---------|-------|----------|
| Dashboard with stats | Yes | Yes |
| Manage customers | Yes | - |
| Manage blouse designs | Yes | Browse only |
| Manage all orders | Yes | Own orders |
| Update order status | Yes | - |
| Revenue analytics | Yes | - |
| Place orders | - | Yes |
| Custom design upload | - | Yes |
| Track orders | - | Yes |
| Payment history | Yes (all) | Yes (own) |

## API Endpoints

### Auth
- `POST /api/auth/register` - Register customer
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Designs
- `GET /api/designs` - Get all designs
- `GET /api/designs/:id` - Get single design
- `POST /api/designs` - Create design (Admin)
- `PUT /api/designs/:id` - Update design (Admin)
- `DELETE /api/designs/:id` - Delete design (Admin)

### Orders
- `POST /api/orders` - Create order (Customer)
- `GET /api/orders/my-orders` - My orders (Customer)
- `GET /api/orders/customer-stats` - Customer stats
- `GET /api/orders/all` - All orders (Admin)
- `GET /api/orders/admin-stats` - Admin stats
- `GET /api/orders/monthly-revenue` - Monthly revenue (Admin)
- `GET /api/orders/revenue-by-design` - Revenue by design (Admin)
- `GET /api/orders/:id` - Single order
- `PUT /api/orders/:id` - Update order (Admin)
- `DELETE /api/orders/:id` - Delete order (Admin)

### Customers (Admin)
- `GET /api/customers` - All customers
- `GET /api/customers/:id` - Single customer
- `PUT /api/customers/:id` - Update customer
- `GET /api/customers/:id/orders` - Customer orders
- `DELETE /api/customers/:id` - Delete customer

### Payments
- `GET /api/payments/all` - All payments (Admin)
- `GET /api/payments/my-payments` - My payments (Customer)

## Sample API Tests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123","phone":"1234567890"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@stitchshop.com","password":"admin123"}'

# Get designs (use token from login response)
curl http://localhost:5000/api/designs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Production Build

```bash
cd frontend
npm run build
# Outputs to frontend/dist/
```

For deployment, serve the frontend `dist/` folder with any static host (Vercel, Netlify) and deploy the backend to a Node.js host (Railway, Render, Heroku).
