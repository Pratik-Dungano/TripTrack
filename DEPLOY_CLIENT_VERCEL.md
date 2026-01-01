# Deploy Client to Vercel - Quick Guide

## ✅ Your Server is Live!
**Server URL:** `https://triptrack-v7k6.onrender.com`

## 🚀 Deploy Client to Vercel (5 Minutes)

### Step 1: Go to Vercel
1. Visit [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click **"Add New"** → **"Project"**

### Step 2: Import Repository
1. Select your **TripTrack** repository
2. Click **"Import"**

### Step 3: Configure Project ⚠️ IMPORTANT
1. **Root Directory**: Set to `client` (not root!)
2. **Framework Preset**: Next.js (auto-detected)
3. **Build Command**: `npm run build` (auto)
4. **Output Directory**: `.next` (auto)

### Step 4: Add Environment Variables 🔑
Click **"Environment Variables"** and add:

**Variable 1:**
- **Name**: `NEXT_PUBLIC_API_URL`
- **Value**: `https://triptrack-v7k6.onrender.com`
- **Environment**: Production, Preview, Development (select all)

**Variable 2:**
- **Name**: `NEXT_PUBLIC_SOCKET_URL`
- **Value**: `https://triptrack-v7k6.onrender.com`
- **Environment**: Production, Preview, Development (select all)

### Step 5: Deploy
1. Click **"Deploy"**
2. Wait for build to complete (~2-3 minutes)
3. You'll get a URL like: `https://triptrack-xxx.vercel.app`

### Step 6: Update Server CORS 🔄
After you get your Vercel URL:

1. **Go to Render Dashboard** → Your Server → **Environment**
2. Find `CORS_ORIGINS` variable
3. **Update it to**:
   ```
   https://triptrack-xxx.vercel.app,http://localhost:3001
   ```
   (Replace `xxx` with your actual Vercel subdomain)
4. **Save** (server will auto-redeploy)

## ✅ Test Your Deployment

1. Visit your Vercel URL
2. Try to **Register** a new account
3. **Login** with your account
4. **Create a Room** and test chat
5. Check browser console (F12) for any errors

## 🐛 Troubleshooting

### CORS Errors
- ✅ Make sure `CORS_ORIGINS` includes your Vercel URL
- ✅ Use `https://` (not `http://`)
- ✅ No trailing slashes

### Socket.IO Not Connecting
- ✅ Check `NEXT_PUBLIC_SOCKET_URL` is set
- ✅ Verify server supports WebSockets (Render does)
- ✅ Check browser console for connection errors

### API 404 Errors
- ✅ Verify `NEXT_PUBLIC_API_URL` is correct
- ✅ Check server is running in Render dashboard
- ✅ Test server directly: `https://triptrack-v7k6.onrender.com`

## 📝 Quick Reference

**Server:** `https://triptrack-v7k6.onrender.com`  
**Client Env Vars:**
- `NEXT_PUBLIC_API_URL=https://triptrack-v7k6.onrender.com`
- `NEXT_PUBLIC_SOCKET_URL=https://triptrack-v7k6.onrender.com`

**Server Env Var (Render):**
- `CORS_ORIGINS=https://your-vercel-url.vercel.app,http://localhost:3001`

---

**That's it!** Your app should be live and working! 🎉

