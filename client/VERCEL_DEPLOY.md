# Vercel Deployment Guide for TripTrack Client

## Your Server URL
**Server is deployed at:** `https://triptrack-v7k6.onrender.com`

## Step-by-Step Vercel Deployment

### Step 1: Prepare Your Repository
Make sure your code is pushed to GitHub:
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push
```

### Step 2: Deploy to Vercel

1. **Go to [vercel.com](https://vercel.com)** and sign in (use GitHub)

2. **Click "Add New" → "Project"**

3. **Import Your Repository**
   - Select your `TripTrack` repository from GitHub
   - Click "Import"

4. **Configure Project Settings**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `client` ⚠️ **IMPORTANT!**
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)
   - **Install Command**: `npm install` (auto-detected)

5. **Set Environment Variables** (CRITICAL!)
   Click "Environment Variables" and add:
   
   ```
   NEXT_PUBLIC_API_URL=https://triptrack-v7k6.onrender.com
   NEXT_PUBLIC_SOCKET_URL=https://triptrack-v7k6.onrender.com
   ```
   
   ⚠️ **Important**: 
   - Use `NEXT_PUBLIC_` prefix (required for client-side access)
   - Use `https://` (not `http://`)
   - No trailing slash

6. **Click "Deploy"**

### Step 3: Update Server CORS

After Vercel deployment, you'll get a URL like: `https://triptrack-xxx.vercel.app`

1. **Go to Render Dashboard** → Your Server → Environment
2. **Update `CORS_ORIGINS`** to include your Vercel URL:
   ```
   https://triptrack-xxx.vercel.app,http://localhost:3001
   ```
   (Replace `xxx` with your actual Vercel subdomain)

3. **Redeploy the server** (or it will auto-redeploy)

### Step 4: Verify Deployment

1. Visit your Vercel URL
2. Try to register/login
3. Check browser console for any CORS errors
4. Test creating a room and chatting

## Troubleshooting

### CORS Errors
- Make sure `CORS_ORIGINS` in Render includes your Vercel URL
- Check that you're using `https://` (not `http://`)
- No trailing slashes in URLs

### Socket.IO Connection Issues
- Verify `NEXT_PUBLIC_SOCKET_URL` is set correctly
- Check that server supports WebSockets (Render does)
- Check browser console for connection errors

### API 404 Errors
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check server logs in Render dashboard
- Make sure server is running and accessible

## Quick Reference

**Server URL:** `https://triptrack-v7k6.onrender.com`  
**Client Environment Variables:**
- `NEXT_PUBLIC_API_URL=https://triptrack-v7k6.onrender.com`
- `NEXT_PUBLIC_SOCKET_URL=https://triptrack-v7k6.onrender.com`

**Server Environment Variables (Render):**
- `CORS_ORIGINS=https://your-app.vercel.app,http://localhost:3001`

