# TripTrack Deployment Guide

This guide will help you deploy TripTrack to production.

## Architecture Overview

- **Client (Next.js)**: Deploy to **Vercel** ✅
- **Server (Express + Socket.IO)**: Deploy to **Railway** or **Render** (Vercel doesn't support Socket.IO well)

---

## Part 1: Deploy Server to Railway (Recommended)

### Step 1: Prepare Your Server

1. **Create a `railway.json` or use Railway's auto-detection**
   - Railway will auto-detect Node.js and run `npm start`
   - Make sure your `package.json` has a `start` script

2. **Update `server/package.json` start script** (if needed):
   ```json
   "start": "node dist/src/index.js"
   ```
   Make sure you have a `build` script that compiles TypeScript:
   ```json
   "build": "tsc"
   ```

### Step 2: Deploy to Railway

1. **Sign up/Login** at [railway.app](https://railway.app)

2. **Create a New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo" (recommended) or "Empty Project"

3. **Add Your Server**
   - If using GitHub: Connect your repo and select the `server/` directory
   - If using Railway CLI: Run `railway init` in the `server/` folder

4. **Set Environment Variables**
   - Go to your project → Variables tab
   - Add these variables:
     ```
     PORT=3000
     MONGO_URI=your-mongodb-atlas-connection-string
     JWT_SECRET=your-random-secret-key
     GEMINI_API_KEY=your-gemini-api-key
     MAPBOX_TOKEN=your-mapbox-token (optional)
     CORS_ORIGINS=https://your-app.vercel.app,http://localhost:3001
     NODE_ENV=production
     ```

5. **Deploy**
   - Railway will automatically build and deploy
   - Note your server URL (e.g., `https://your-server.railway.app`)

---

## Part 2: Deploy Client to Vercel

### Step 1: Prepare Your Client

1. **Create `.env.local` in `client/` directory** (for local testing):
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3000
   NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
   ```

### Step 2: Deploy to Vercel

1. **Sign up/Login** at [vercel.com](https://vercel.com)

2. **Import Your Project**
   - Click "Add New" → "Project"
   - Import from GitHub (recommended) or upload
   - **Important**: Set the **Root Directory** to `client/`

3. **Configure Build Settings**
   - Framework Preset: **Next.js**
   - Root Directory: `client`
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)

4. **Set Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add:
     ```
     NEXT_PUBLIC_API_URL=https://your-server.railway.app
     NEXT_PUBLIC_SOCKET_URL=https://your-server.railway.app
     ```
   - **Important**: Use your Railway server URL (not localhost!)

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://your-app.vercel.app`

6. **Update Server CORS**
   - Go back to Railway → Variables
   - Update `CORS_ORIGINS` to include your Vercel URL:
     ```
     CORS_ORIGINS=https://your-app.vercel.app,http://localhost:3001
     ```
   - Redeploy the server

---

## Alternative: Deploy Server to Render

If you prefer Render over Railway:

1. **Sign up** at [render.com](https://render.com)

2. **Create a New Web Service**
   - Connect your GitHub repo
   - Select the `server/` directory

3. **Configure**
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `node dist/src/index.js`
   - **Environment**: Node

4. **Set Environment Variables** (same as Railway)

5. **Deploy**

---

## MongoDB Setup (MongoDB Atlas)

1. **Create Account** at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

2. **Create a Cluster** (Free tier is fine)

3. **Get Connection String**
   - Click "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Example: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/triptrack?retryWrites=true&w=majority`

4. **Add to Server Environment Variables**
   - Set `MONGO_URI` to your Atlas connection string

---

## Post-Deployment Checklist

- [ ] Server is running and accessible
- [ ] Client can connect to server API
- [ ] Socket.IO connections work (test chat)
- [ ] MongoDB is connected
- [ ] Environment variables are set correctly
- [ ] CORS allows your Vercel domain
- [ ] Test full flow: Register → Login → Create Room → Chat → Analyze → Poll

---

## Troubleshooting

### Socket.IO Connection Issues
- Make sure `NEXT_PUBLIC_SOCKET_URL` matches your server URL
- Check server CORS settings include your Vercel domain
- Verify WebSocket support on your server platform

### API 404 Errors
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check server logs for route errors
- Ensure server is running and accessible

### CORS Errors
- Update `CORS_ORIGINS` in server environment variables
- Include both `https://` and `http://` versions if needed
- Restart server after changing CORS settings

---

## Local Development After Deployment

For local development, create `client/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

This allows you to develop locally while your production app uses the deployed server.

