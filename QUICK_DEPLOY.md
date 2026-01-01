# Quick Deployment Guide

## TL;DR - Deploy in 10 Minutes

### 1. Deploy Server (Railway) - 5 min
```bash
# Option A: Railway CLI
cd server
railway login
railway init
railway up

# Option B: Railway Web UI
1. Go to railway.app
2. New Project → Deploy from GitHub
3. Select your repo, set root to "server/"
4. Add env vars (see below)
```

**Required Environment Variables:**
```
PORT=3000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/triptrack
JWT_SECRET=your-random-secret-here
GEMINI_API_KEY=your-gemini-key
CORS_ORIGINS=https://your-app.vercel.app
```

**Note your Railway URL:** `https://your-server.railway.app`

---

### 2. Deploy Client (Vercel) - 5 min
```bash
# Option A: Vercel CLI
cd client
vercel login
vercel --prod

# Option B: Vercel Web UI
1. Go to vercel.com
2. Import Project → GitHub
3. Set Root Directory to "client/"
4. Add env vars (see below)
5. Deploy
```

**Required Environment Variables:**
```
NEXT_PUBLIC_API_URL=https://your-server.railway.app
NEXT_PUBLIC_SOCKET_URL=https://your-server.railway.app
```

---

### 3. Update Server CORS
Go back to Railway → Variables → Update:
```
CORS_ORIGINS=https://your-app.vercel.app
```
Redeploy server.

---

## That's It! 🎉

Your app is live at: `https://your-app.vercel.app`

---

## Need MongoDB?

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Get connection string
4. Add to Railway as `MONGO_URI`

---

## Troubleshooting

**Socket.IO not working?**
- Check `NEXT_PUBLIC_SOCKET_URL` matches server URL
- Verify CORS includes your Vercel domain

**API 404?**
- Check `NEXT_PUBLIC_API_URL` is set
- Verify server is running (check Railway logs)

**CORS errors?**
- Update `CORS_ORIGINS` in Railway
- Include full URL: `https://your-app.vercel.app` (no trailing slash)

