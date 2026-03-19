# Deployment Guide - CareerCraft AI

This guide will help you deploy CareerCraft AI to production in minutes.

## 🚀 Quick Start - Deploy to Vercel (Recommended)

Vercel is the easiest deployment for Next.js apps. Takes 2 minutes.

### Step 1: Push Code to GitHub

```bash
# Create GitHub repository
# Initialize git
git init
git add .
git commit -m "Initial CareerCraft AI commit"

# Add GitHub remote (replace with your repo)
git remote add origin https://github.com/YOUR_USERNAME/careercraft-ai.git
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "New Project"
4. Select your `careercraft-ai` repository
5. Click "Import"

### Step 3: Configure Environment Variables

In Vercel dashboard:
1. Go to Settings → Environment Variables
2. Add the following:

```
CLAUDE_API_KEY=sk-ant-...
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### Step 4: Deploy

Click "Deploy" and wait 2-3 minutes. Your app is LIVE! 🎉

**Your live URL**: `https://careercraft-ai.vercel.app`

---

## 🌐 Alternative Deployment Options

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the project
npm run build

# Deploy
netlify deploy --prod --dir=.next
```

### Deploy to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Deploy
railway up
```

### Deploy to AWS Amplify

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Configure
amplify configure

# Initialize
amplify init

# Publish
amplify publish
```

### Deploy to DigitalOcean App Platform

1. Create account at [digitalocean.com](https://digitalocean.com)
2. Create App → GitHub → Select repository
3. Follow the prompts
4. Click Deploy

---

## 🔒 Environment Setup for Production

### 1. Get Claude API Key
- Visit [console.anthropic.com](https://console.anthropic.com)
- Create account
- Go to API Keys
- Create new key
- Add to your deployment platform

### 2. Set Up Supabase (Optional - for data persistence)

```bash
# Create Supabase project at supabase.com
# Create tables (SQL):

CREATE TABLE resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  name TEXT,
  personal_info JSONB,
  experience JSONB,
  skills TEXT[],
  education JSONB,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE job_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  resume_id uuid,
  job_description TEXT,
  ats_score INT,
  parsed_data JSONB,
  created_at TIMESTAMP DEFAULT now()
);

# Get credentials
# Add to environment variables:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# SUPABASE_SERVICE_ROLE_KEY
```

---

## ✅ Pre-Deployment Checklist

- [ ] All environment variables are configured
- [ ] `npm run build` completes without errors
- [ ] No console errors in development
- [ ] PDF export works
- [ ] API routes respond correctly
- [ ] Responsive design works on mobile
- [ ] README.md is complete
- [ ] .gitignore includes `/node_modules`
- [ ] No sensitive data in code
- [ ] Package.json has correct scripts

---

## 🧪 Testing Before Deployment

```bash
# Build locally
npm run build

# Start production server
npm start

# Test all features
# - Resume editor
# - Job parser
# - ATS calculator
# - Bullet enhancer
# - PDF export
```

---

## 📊 Monitoring & Analytics

After deployment, add monitoring:

### Vercel Analytics
- Automatic in Vercel dashboard
- View: Deployments, Functions, usage

### Add Custom Analytics

```typescript
// src/components/Analytics.tsx
import { Analytics } from "@vercel/analytics/react";

export default function Layout() {
  return (
    <>
      <YourApp />
      <Analytics />
    </>
  );
}
```

### Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
```

```typescript
// next.config.js
import { withSentryConfig } from "@sentry/nextjs";

export default withSentryConfig(nextConfig, {
  org: "your-org",
  project: "careercraft-ai",
});
```

---

## 🔄 CI/CD Pipeline Setup

### Using GitHub Actions (Free)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install
        run: npm install --legacy-peer-deps
      
      - name: Build
        run: npm run build
      
      - name: Test
        run: npm run lint
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 🚨 Troubleshooting Deployments

### Build Fails: "Module Not Found"
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install --legacy-peer-deps
npm run build
```

### Too Many Functions
- Vercel free tier limits functions
- Combine API routes into fewer functions
- Or upgrade to Pro tier

### Environment Variables Not Working
- Check Vercel dashboard → Settings → Environment Variables
- Restart deployment after adding variables
- Prefixed with `NEXT_PUBLIC_` are visible in browser

### PDF Export Returns 500 Error
- Check that pdf-lib is installed
- Verify byte array is being returned correctly
- Check browser console for errors

### API Calls Timeout
- Add timeout handling in fetch requests
- Use shorter API calls
- Cache responses client-side

---

## 📈 Post-Deployment

### 1. Set Up Domain
```
# In Vercel Dashboard:
Settings → Domains → Add custom domain
Add your domain (careercraft-ai.com)
Update DNS records
```

### 2. Enable HTTPS (Automatic with Vercel)
Your site is HTTPS by default! 🔒

### 3. Set Up Email Notifications
```
# Vercel Dashboard:
Settings → Notifications → Email alerts
```

### 4. Monitor Performance
```
# Vercel Dashboard:
Analytics → Check Core Web Vitals
Optimize heavily loaded components
```

---

## 💡 Performance Optimization Tips

### Reduce Bundle Size
```bash
# Analyze bundle
npm install -D @next/bundle-analyzer

# In next.config.js
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});
```

### Use Image Optimization
```typescript
import Image from "next/image";

// Instead of <img>, use <Image> for optimization
```

### Enable Static Generation
```typescript
// In page.tsx
export const revalidate = 3600; // Revalidate every hour
```

---

## 🎯 Success Metrics

After deployment, track:

1. **Page Load Time**: < 2 seconds
2. **API Response Time**: < 500ms
3. **Uptime**: 99.9%
4. **Error Rate**: < 0.1%
5. **User Engagement**: > 3 min/session

---

## 📱 Mobile Optimization

Verify mobile functionality:

```bash
# Test on Android
npm run dev
# Visit from phone on same network: http://YOUR_IP:3000

# Or use Vercel Preview URL:
# https://careercraft-ai-[random].vercel.app
```

---

## 🔐 Security Checklist

- [ ] API keys not committed to repo
- [ ] CORS properly configured
- [ ] Input validation on all forms
- [ ] No SQL injection vulnerabilities
- [ ] Rate limiting on API endpoints
- [ ] HTTPS enforced
- [ ] Security headers configured

---

## 🆘 Getting Help

**Deployment Issues?**
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Community: https://github.com/vercel/next.js/discussions

**API Issues?**
- Claude Docs: https://docs.anthropic.com
- Anthropic Support: support@anthropic.com

---

## 🎉 Congratulations!

Your CareerCraft AI is now live on the internet! Share it with:
- LinkedIn community
- Reddit job-seeking forums
- Dev communities (Dev.to, HackerNews)
- Friends and family

## Next Steps:

1. ✅ Get feedback from users
2. ✅ Track analytics
3. ✅ Implement user requests
4. ✅ Scale with more AI features
5. ✅ Monetize (if you want!)

---

**Happy deploying! 🚀**
