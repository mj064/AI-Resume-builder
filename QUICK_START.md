# Quick Start Guide - CareerCraft AI

Get CareerCraft AI running on your computer in 5 minutes.

## ⚡ 5-Minute Setup

### 1. Install Node.js (If You Don't Have It)
- Download from [nodejs.org](https://nodejs.org)
- Choose LTS (Long Term Support) version
- Run installer and follow steps
- Verify installation:
```bash
node --version
npm --version
```

### 2. Navigate to Project
```bash
cd path/to/AI_resume_builder
```

### 3. Install Dependencies
```bash
npm install --legacy-peer-deps
```
(Takes ~2-3 minutes on first install)

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open in Browser
Go to: **http://localhost:3000**

🎉 **Done! The app is running!**

---

## 📱 Using the App

### Resume Editor (Tab 1)
1. Enter your personal information
2. Add job experiences
3. List your skills
4. Add education

```
💡 Tip: You can paste a resume but the app currently reads it as text.
       To fully import a resume, you'd need PDF parsing (future feature).
```

### Job Parser (Tab 2)
1. Copy-paste a job description
2. Click "Parse Job Description"
3. See extracted skills and requirements

```
💡 Tip: Jobs don't need to be from a real job board.
       You can paste any job description text.
```

### Bullet Enhancer (Tab 3)
1. See your experiences listed
2. Click "Enhance Bullet" on any experience
3. Compare before/after
4. Click "Apply Enhancement"

### Skill Gap Analysis (Tab 4)
- See radar chart of your skills vs. job requirements
- Review recommended courses
- Plan learning goals

### Interview Prep (Tab 5)
1. Click "Generate Interview Questions"
2. Review 10 AI-generated questions
3. Expand each for STAR method tips
4. Prepare your answers

### Export PDF (Tab 6)
1. Choose a template (Modern, Tech, Finance, Creative)
2. Click "Download PDF Resume"
3. Your file gets downloaded!

---

## 🎮 Try This Demo Flow

**Time: 3 minutes**

1. **Resume Editor**: Add yourself
   - Name: "John Smith"
   - Email: "john@example.com"
   - Phone: "555-123-4567"
   - Add 1 experience:
     - Job Title: "Web Developer"
     - Company: "TechCorp"
     - Description: "helped with website"
   - Add 2 skills: "JavaScript", "React"

2. **Job Parser**: Paste this job:
   ```
   Senior React Developer - $150K
   5+ years experience with React and TypeScript
   Need AWS experience
   Looking for someone to lead a team
   Must have strong communication skills
   ```

3. **Watch ATS Score**: Check the score on the right (should be ~40-50%)

4. **Bullet Enhancer**: Click enhance on your experience
   - See it rewrite "helped with website"
   - Review the enhanced version
   - Click Apply

5. **Check ATS Score Again**: It improved! (maybe 55-65%)

6. **Interview Generator**: Click "Generate Interview Questions"
   - Learn about interviewing
   - Read STAR method tips

7. **Export PDF**: Download as "Modern" template
   - Open the PDF
   - See your formatted resume!

---

## 🔧 Troubleshooting

### Port 3000 Already in Use
```bash
# On Mac/Linux
lsof -i :3000
kill -9 <PID>

# On Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### npm install Fails
```bash
# Clear cache and try again
npm cache clean --force
npm install --legacy-peer-deps
```

### Development Server Crashes
```bash
# Stop terminal (Ctrl+C)
# Restart
npm run dev
```

### Looks Ugly/No Styling
```bash
# Reload the page (Ctrl+Shift+R on Windows/Linux, Cmd+Shift+R on Mac)
# This hard-refreshes and clears cache
```

### Can't Upload Resume
```
💡 This is a known limitation in the demo.
   Full PDF parsing would require a backend service.
   For now, manually enter your resume data.
```

---

## 💻 Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server (after build)
npm start

# Run linter
npm run lint

# Check for TypeScript errors
npx tsc --noEmit
```

---

## 📂 Project Structure

```
AI_resume_builder/
├── src/
│   ├── app/
│   │   ├── api/                    # Backend API routes
│   │   │   ├── parse-job-description/
│   │   │   ├── calculate-ats-score/
│   │   │   ├── enhance-bullet-point/
│   │   │   ├── generate-interview-questions/
│   │   │   └── export-pdf/
│   │   ├── layout.tsx              # Main layout
│   │   ├── page.tsx                # Home page
│   │   └── globals.css             # Global styles
│   └── components/                 # React components
│       ├── Header.tsx
│       ├── ResumeEditor.tsx
│       ├── JobDescriptionParser.tsx
│       ├── ATSScore.tsx
│       ├── BulletPointEnhancer.tsx
│       ├── SkillGapRadar.tsx
│       ├── InterviewGenerator.tsx
│       └── PDFExport.tsx
├── README.md                       # Full documentation
├── HACKATHON_STRATEGY.md           # Hackathon guide
├── DEPLOYMENT.md                   # Deployment guide
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
├── tailwind.config.js              # Tailwind config
├── next.config.js                  # Next.js config
└── .env.example                    # Environment template
```

---

## 🎨 Customizing the App

### Change Theme Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#YOUR_COLOR',
      secondary: '#YOUR_COLOR',
    },
  },
},
```

### Add New Feature
1. Create new component in `src/components/`
2. Add tab in `src/app/page.tsx`
3. Create API route if needed in `src/app/api/`

### Modify Resume Structure
Edit `src/components/ResumeEditor.tsx` to add new fields

---

## 🚀 Next Steps After Setup

### 1. Understand the Code
- Open `src/app/page.tsx` - main component
- Explore `src/components/` - each feature
- Check `src/app/api/` - backend logic

### 2. Enable AI (Optional)
- Get Claude API key from https://console.anthropic.com
- Add to `.env.local`:
  ```
  CLAUDE_API_KEY=sk-ant-...
  ```
- Uncomment API calls in `/api/**/route.ts` files

### 3. Test Everything
- Fill resume editor
- Parse a job description
- See ATS score change
- Enhance a bullet point
- Export a PDF

### 4. Deploy to Internet
- See DEPLOYMENT.md for Vercel (easiest)
- Share your link with friends!

---

## 🎯 Pro Tips

✅ **Use Real Resume Data**
- Test with your actual resume
- See your real ATS score
- Get personalized interview questions

✅ **Try Different Job Descriptions**
- Parse jobs from LinkedIn
- Parse jobs from Indeed
- Watch ATS scores vary by role

✅ **Save Your Resume**
- Currently saves only in browser memory
- To persist, enable Supabase in .env.local

✅ **Share Your PDF**
- Export PDF and email to yourself
- Use in real job applications!

---

## ❓ FAQ

**Q: Can I use this for real job applications?**
A: Yes! Export the PDF and attach to real job applications.

**Q: Will my data be saved?**
A: Currently only in browser's memory. Closes when you clear browser cache. Enable Supabase to persist.

**Q: Can I collaborate with someone?**
A: Not yet. Future version will have collaborative editing.

**Q: Does the AI really work?**
A: Yes, if you enable Claude API. Otherwise, it uses helpful mock suggestions.

**Q: Can I use this on my phone?**
A: Partially - the interface is responsive but typing resume content on phone is annoying.

**Q: How do I export my resume?**
A: Click "Export PDF" tab, choose template, click download.

---

## 📞 Need Help?

- 🐛 **Bug?** Check the browser console (F12)
- 📖 **More details?** Read README.md
- 🚀 **Deploy?** Read DEPLOYMENT.md
- 🏆 **Hackathon?** Read HACKATHON_STRATEGY.md

---

## 🎉 Congratulations!

You're all set! Start building amazing resumes with CareerCraft AI! 

**Now go get that job offer! 💼**

---

Need more help? The full README.md has everything: API documentation, business model, roadmap, and more!
