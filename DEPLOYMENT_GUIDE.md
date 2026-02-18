# Deployment Guide for StitchShop

This guide outlines how to deploy the **StitchShop** application to production using **Vercel** (Frontend), **Render** (Backend), and **MongoDB Atlas** (Database).

## Prerequisites

1.  **GitHub Repository**: Ensure your project is pushed to GitHub.
2.  **Accounts**: Create accounts on [Vercel](https://vercel.com), [Render](https://render.com), and [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).

---

## Step 1: Database Setup (MongoDB Atlas)

1.  **Create Cluster**: Log in to MongoDB Atlas and create a new free cluster.
2.  **Create User**: Go to "Database Access" and create a database user (remember the password).
3.  **Allow Access**: Go to "Network Access" and add IP Address `0.0.0.0/0` (allow access from anywhere).
4.  **Get Connection String**:
    - Click "Connect" -> "Connect your application".
    - Copy the connection string.
    - Replace `<password>` with your actual password.
    - **Save this string**; you will need it for the Backend.

---

## Step 2: Backend Deployment (Render)

1.  **New Web Service**: Log in to Render and click "New" > "Web Service".
2.  **Connect Repo**: Select your GitHub repository.
3.  **Configure**:
    - **Name**: `stitch-shop-backend` (or similar).
    - **Root Directory**: `backend` (Important!).
    - **Runtime**: `Node`.
    - **Build Command**: `npm install`.
    - **Start Command**: `npm start`.
4.  **Environment Variables**:
    - Add the following variables:
        - `NODE_ENV`: `production`
        - `MONGO_URI`: (Your MongoDB connection string from Step 1)
        - `JWT_SECRET`: (A long, random secret string)
        - `CLIENT_URL`: (Leave empty for now, we will update it after deploying frontend)
5.  **Deploy**: Click "Create Web Service".
    - Wait for the deployment to finish.
    - **Copy the Backend URL** (e.g., `https://stitch-shop-backend.onrender.com`).

---

## Step 3 (Option A): Frontend Deployment (Vercel) - Recommended

1.  **New Project**: Log in to Vercel and click "Add New..." > "Project".
2.  **Import Repo**: Select your GitHub repository.
3.  **Configure**:
    - **Root Directory**: `frontend`.
    - **Framework Preset**: Vite (should be auto-detected).
    - **Build Command**: `vite build` (default).
    - **Output Directory**: `dist` (default).
4.  **Environment Variables**:
    - Add the following variable:
        - `VITE_API_URL`: (Your Backend URL from Step 2, e.g., `https://stitch-shop-backend.onrender.com/api`)
        - **Note**: Ensure you add `/api` at the end if your backend routes are prefixed with it.
5.  **Deploy**: Click "Deploy".

---

## Step 3 (Option B): Frontend Deployment (Render)

If you prefer to keep everything on Render:

1.  **New Static Site**: Log in to Render and click "New" > "Static Site".
2.  **Connect Repo**: Select your GitHub repository.
3.  **Configure**:
    - **Name**: `stitch-shop-frontend`.
    - **Root Directory**: `frontend`.
    - **Build Command**: `npm install && npm run build`.
    - **Publish Directory**: `dist`.
4.  **Environment Variables**:
    - Add `VITE_API_URL` with your Backend URL (e.g., `https://stitch-shop-backend.onrender.com/api`).
5.  **Redirects/Rewrites** (Critical for React Router):
    - Go to **Redirects/Rewrites** tab in your Render Static Site settings.
    - Add a rule:
        - **Source**: `/*`
        - **Destination**: `/index.html`
        - **Action**: `Rewrite`
    - This ensures that refreshing a page like `/profile` doesn't give a 404 error.
6.  **Deploy**: Click "Create Static Site".

---

## Step 4: Final Configuration

1.  **Update Backend CORS**:
    - Go back to your **Render Dashboard** > **Environment**.
    - Add/Update `CLIENT_URL` with your **Frontend URL** (e.g., `https://stitch-shop-frontend.vercel.app`).
    - Render will automatically redeploy.

## Verification

1.  Open your Vercel Frontend URL.
2.  Try to Log In or Sign Up.
3.  Check if data is loading from the database.

## Troubleshooting

- **CORS Errors**: Ensure `CLIENT_URL` in Backend matches the Frontend URL exactly (remove trailing slashes if needed).
- **Images not loading**: By default, uploaded images are stored locally in `backend/uploads`. **This will NOT work on Render** because the file system is ephemeral (files are deleted on restart).
    - **Solution**: You must use **Cloudinary** for image storage in production.
    - Ensure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set in Render Environment Variables.
