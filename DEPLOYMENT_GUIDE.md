# 🚀 Digital Love Diary - Complete Deployment Guide

## Prerequisites Checklist
- [ ] GitHub account created
- [ ] Vercel account created (connect with GitHub)
- [ ] Render account created
- [ ] MongoDB Atlas account with cluster running
- [ ] MongoDB credentials (username/password) saved
- [ ] Git installed on your machine

---

## PART 1: Prepare Your GitHub Repository

### Step 1.1: Initialize Git (if not already done)
```bash
cd /Users/deepmehta/Documents/Projects/website
git init
git add .
git commit -m "Initial commit: Digital Love Diary website"
```

### Step 1.2: Create GitHub Repository
1. Go to https://github.com/new
2. Create repository name: `digital-love-diary`
3. Choose **Public** (for Vercel free tier)
4. Click "Create repository"

### Step 1.3: Push Code to GitHub
```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/digital-love-diary.git
git branch -M main
git push -u origin main
```

**Verify:** Go to GitHub.com and confirm your code is there.

---

## PART 2: Deploy Backend to Render

### Step 2.1: Prepare Backend Folder Structure
Your backend should have this structure:
```
server/
  ├── models/
  ├── routes/
  ├── db.js
  ├── server.js
  ├── package.json
  ├── .env
  └── uploads/
```

### Step 2.2: Create `.gitignore` in `/server` folder (if not exists)
```bash
cd /Users/deepmehta/Documents/Projects/website/server
cat > .gitignore << 'EOF'
node_modules/
.env
uploads/
*.log
EOF
```

### Step 2.3: Push Backend to GitHub (create separate branch or folder)
Make sure your `/server` folder is in the GitHub repo:
```bash
cd /Users/deepmehta/Documents/Projects/website
git add server/
git commit -m "Add backend server"
git push origin main
```

### Step 2.4: Create Render Service
1. Go to https://dashboard.render.com
2. Click **"New +" → "Web Service"**
3. Click **"Connect a repository"**
4. Select your `digital-love-diary` repository
5. Fill in the form:
   - **Name:** `digital-love-diary-backend`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free (if available)

### Step 2.5: Set Environment Variables on Render
After creating the service:
1. Go to **Settings → Environment**
2. Add these variables:

| Key | Value |
|-----|-------|
| `PORT` | `5000` |
| `MONGO_URI` | `mongodb+srv://shiva0084_db_user:o2sm9O8dV0mwq9RN@cluster0.kzol3iw.mongodb.net/love-diary?retryWrites=true&w=majority` |
| `CORS_ORIGIN` | *(will update after Vercel deployment - leave blank for now)* |
| `JWT_SECRET` | `your_secret_key_12345` |

**⚠️ Note:** You'll update `CORS_ORIGIN` after getting your Vercel URL.

### Step 2.6: Enable HTTPS
Render automatically provides HTTPS. No action needed.

### Step 2.7: Deploy Backend
1. Click **"Deploy"** button
2. Wait for build to complete (3-5 minutes)
3. **Copy your backend URL** from the top (looks like: `https://digital-love-diary-backend.onrender.com`)

**Verify:** Open `https://your-render-url/api/proposal/status` in browser. It should return JSON.

### Step 2.8: Update Server Code to Accept Render URL
Update `/server/server.js` CORS configuration:

```javascript
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
};
app.use(cors(corsOptions));
```

This is already done if you have the `.env` setup correctly.

---

## PART 3: Deploy Frontend to Vercel

### Step 3.1: Update Frontend API URL
Edit `/client/src/App.js` or where API calls are made:

**Option A: Use Environment Variable (Recommended)**
Create `/client/.env.production`:
```
REACT_APP_API_URL=https://your-render-backend-url.onrender.com
```

**Option B: Update Fetch Calls**
In all components, replace:
```javascript
http://localhost:5002
```
with:
```javascript
process.env.REACT_APP_API_URL || 'http://localhost:5002'
```

**Check these files:**
- `/client/src/components/MemoryTimeline.js` - Line ~25, 75, 120, etc.
- `/client/src/pages/ProposalPage.js` - Line ~33
- `/client/src/components/Letters.js`
- `/client/src/components/MeetPlanner.js`

### Step 3.2: Verify package.json in `/client`
Make sure it has:
```json
{
  "name": "digital-love-diary",
  "version": "0.1.0",
  "private": true,
  "proxy": "http://localhost:5002",
  "dependencies": {
    "react": "^18.x.x",
    "react-dom": "^18.x.x",
    ...
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    ...
  }
}
```

### Step 3.3: Update GitHub with API URL Changes
```bash
cd /Users/deepmehta/Documents/Projects/website
git add .
git commit -m "Update API URL for production deployment"
git push origin main
```

### Step 3.4: Create Vercel Project
1. Go to https://vercel.com/new
2. Click **"Continue with GitHub"** (sign in if needed)
3. Select your `digital-love-diary` repository
4. Click **"Import"**

### Step 3.5: Configure Vercel Settings
1. **Framework Preset:** React
2. **Root Directory:** `client`
3. **Build Command:** `npm run build`
4. **Output Directory:** `build`

### Step 3.6: Set Environment Variables
1. Go to **Settings → Environment Variables**
2. Add:
   - **Name:** `REACT_APP_API_URL`
   - **Value:** `https://your-render-backend-url.onrender.com`
   - **Environments:** Production, Preview, Development

### Step 3.7: Deploy Frontend
1. Click **"Deploy"** button
2. Wait for build to complete (2-3 minutes)
3. **Copy your Vercel URL** (looks like: `https://digital-love-diary.vercel.app`)

**Verify:** Open your Vercel URL in browser. You should see the proposal page.

---

## PART 4: Connect Backend to Frontend

### Step 4.1: Update Render CORS Settings
1. Go to your Render backend service
2. Go to **Settings → Environment**
3. Find `CORS_ORIGIN` and update it:
   - **Value:** `https://your-vercel-url.vercel.app`
4. Manually redeploy (Render will detect changes)

### Step 4.2: Test Backend Connection
In browser DevTools (F12), test these API calls:

```javascript
// Check in browser console
fetch('https://your-render-url.onrender.com/api/proposal/status')
  .then(r => r.json())
  .then(d => console.log(d))
```

Expected response: `{ success: true }` or similar.

---

## PART 5: MongoDB Atlas Verification

### Step 5.1: Verify MongoDB Connection
1. Go to https://cloud.mongodb.com
2. Select your cluster
3. Click **"Connect"**
4. Verify connection string matches in your `.env`:
   ```
   mongodb+srv://shiva0084_db_user:o2sm9O8dV0mwq9RN@cluster0.kzol3iw.mongodb.net/love-diary?retryWrites=true&w=majority
   ```

### Step 5.2: Add Render IP to MongoDB Whitelist
1. MongoDB Atlas → **Network Access**
2. Click **"Add IP Address"**
3. Choose **"Allow Access from Anywhere"** (for free tier Render)
4. Click **"Confirm"**

### Step 5.3: Test MongoDB Connection
The connection is tested when you:
1. Accept the proposal on your Vercel site
2. Create a memory
3. Write a letter
4. All data should appear in MongoDB Atlas

---

## PART 6: Post-Deployment Configuration

### Step 6.1: Update Proxy (if using localhost)
If you still develop locally, update `/client/package.json`:
```json
{
  "proxy": "http://localhost:5002"
}
```

When deployed, use environment variables instead.

### Step 6.2: Enable Analytics (Optional)
**Vercel:** Settings → Analytics (built-in)
**Render:** Settings → Logs (built-in)

### Step 6.3: Set Up Auto-Deploys
Both Vercel and Render auto-deploy on GitHub push. Enable in:
- **Vercel:** Settings → Git (enabled by default)
- **Render:** Settings → Redeploy on push (enable)

---

## PART 7: Troubleshooting Common Issues

### Frontend shows blank page or 404
```
✓ Check Vercel logs: Dashboard → Deployments → View logs
✓ Verify API_URL environment variable is set
✓ Hard refresh browser (Ctrl+Shift+R)
✓ Check REACT_APP_API_URL in .env.production
```

### Backend returns CORS error
```
✓ Check CORS_ORIGIN in Render environment variables
✓ Verify Vercel URL is correct
✓ Render requires redeploy after env changes
✓ Clear browser cache and restart
```

### Theme system not working
```
✓ localStorage is preserved in Vercel
✓ Verify ThemeContext is properly imported
✓ Check CSS variables in index.css
✓ Hard refresh browser to clear cache
```

### MongoDB connection fails
```
✓ Verify MONGO_URI is correct in Render
✓ Check IP whitelist in MongoDB Atlas (allow all IPs for free tier)
✓ Render logs will show connection error
✓ Verify credentials are correct
```

### Memory photos not displaying
```
✓ Render uploads folder is temporary (resets on redeploy)
✓ SOLUTION: Store images in MongoDB (base64) or use cloud storage
✓ For now, test with small images
```

---

## PART 8: Verification Checklist ✅

### Frontend (Vercel URL)
- [ ] **Proposal Page Loads** - Open Vercel URL, see "Our Love Story" and proposal
- [ ] **Accept Proposal** - Click YES button, page redirects to home
- [ ] **Timer Works** - Home page shows "Time Together" counting up
- [ ] **Memory Timeline** - Create a memory with photo
- [ ] **Memory Detail Modal** - Click memory card, full details open
- [ ] **Photos Display** - Click photo in modal, fullscreen viewer works
- [ ] **Location Map** - See Leaflet map with heart markers
- [ ] **Letters Section** - Write a letter, save it
- [ ] **Meet Planner** - Schedule a future meet
- [ ] **Theme Toggle** - Light/dark mode works, persists on refresh
- [ ] **Background Animation** - See animated gradient and stars
- [ ] **Mobile Responsive** - Test on phone (DevTools mobile view)

### Backend (Render URL)
- [ ] **Service Running** - Open `https://your-render-url/api/proposal/status`, see JSON response
- [ ] **CORS Working** - No CORS errors in browser console
- [ ] **Create Memory** - POST to `/api/memories/` returns success
- [ ] **Fetch Memories** - GET from `/api/memories/:coupleId` returns data
- [ ] **File Upload** - Photos upload and serve correctly
- [ ] **Letters Work** - POST/GET letters endpoints functional
- [ ] **Meets Work** - Schedule and retrieve meets

### Database (MongoDB Atlas)
- [ ] **Connection Successful** - Check Render logs show "MongoDB connected"
- [ ] **Data Persists** - Create memory, refresh page, data still there
- [ ] **Collections Created** - Check MongoDB Atlas has `memories`, `letters`, `meets` collections
- [ ] **Documents Saved** - View data in MongoDB Atlas collections

### API Communication
- [ ] **Theme Saved** - Change theme, refresh page, preference persists
- [ ] **Proposal Accepted** - localStorage updated and saved
- [ ] **Anniversary Created** - Memory with "💍 Our Anniversary" appears
- [ ] **No 404 Errors** - Console shows no failed requests
- [ ] **No CORS Errors** - Console shows no CORS warnings

---

## Final Commands Reference

### Deploy Frontend Changes
```bash
cd /Users/deepmehta/Documents/Projects/website
git add .
git commit -m "Update: [describe change]"
git push origin main
# Vercel auto-deploys, check dashboard in 2-3 minutes
```

### Deploy Backend Changes
```bash
cd /Users/deepmehta/Documents/Projects/website
git add server/
git commit -m "Update: [describe change]"
git push origin main
# Render auto-deploys, check dashboard in 2-3 minutes
```

### View Render Logs
```
https://dashboard.render.com → Select service → Logs
```

### View Vercel Logs
```
https://vercel.com → Select project → Deployments → View logs
```

---

## Important Notes

⚠️ **Free Tier Limitations:**
- **Render:** Spins down inactive services (slow first load)
- **Vercel:** Limited build minutes (usually sufficient)
- **MongoDB Atlas:** 512MB storage (adequate for small projects)

✅ **To Keep Services Awake:**
- Send periodic pings from cron job (not covered here)
- Or upgrade to paid plan

💾 **Uploads Note:**
- Render restarts reset the `/uploads` folder
- **Long-term solution:** Use AWS S3 or MongoDB for image storage
- **For now:** Images must be small and re-uploaded after redeploy

🔐 **Security Note:**
- Never commit `.env` files
- All sensitive keys in environment variables only
- Git `.gitignore` configured properly

---

## Your Live Links

After deployment, save these:

**Frontend:** `https://your-vercel-url.vercel.app`

**Backend:** `https://your-render-url.onrender.com`

**MongoDB Atlas:** `https://cloud.mongodb.com`

---

## Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Render Docs:** https://render.com/docs
- **MongoDB Atlas:** https://docs.atlas.mongodb.com
- **React Deployment:** https://create-react-app.dev/deployment

---

## Next Steps (Optional Improvements)

1. **Add custom domain** to Vercel
2. **Set up email notifications** for deployment failures
3. **Configure monitoring** (Render has built-in)
4. **Optimize images** before upload
5. **Add API rate limiting** to backend
6. **Set up backup strategy** for MongoDB

---

**Deployment Status:** Ready for production! 🎉

Questions? Check the logs first - they usually provide clear error messages.
