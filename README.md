# MockAI - AI-Powered Mock Interview Platform

A full-stack mock interview application built with **Next.js 16**, **React 19**, **Prisma 6 + MongoDB**, **NextAuth v5**, and **Google Gemini**. Practice interviews with an AI interviewer, get instant feedback, and track your progress.

## Features

- **AI-Powered Questions**: Intelligent interview questions tailored to your role, seniority, and interview type
- **Real-time Feedback**: Instant AI evaluation with scores, strengths, and areas for improvement
- **Technical & Behavioral**: Practice both technical and behavioral interviews
- **Progress Tracking**: Dashboard with stats, history, and performance analytics
- **Multiple Auth Methods**: Email/password and Google OAuth
- **n8n Integration**: Automated post-processing workflows via webhooks

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **UI** | React 19, Tailwind CSS 4, Radix UI |
| **Database** | MongoDB via Prisma 6 + MongoDB Atlas |
| **Auth** | NextAuth v5 (Auth.js) with Credentials + Google |
| **AI** | Google Gemini 2.0 Flash (free tier) |
| **Workflow** | n8n (optional, for post-processing) |
| **Deployment** | Vercel |

## Prerequisites

- Node.js 18+
- Google Gemini API key (free tier available)
- (Optional) n8n instance for workflow automation

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url>
cd mock-interview-app
npm install
```

### 2. Set up environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - MongoDB connection string (local: `mongodb://localhost:27017/mockai`, Atlas: `mongodb+srv://...`)
- `AUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `GEMINI_API_KEY` - Your Google Gemini API key (get one free at https://aistudio.google.com/apikey)

Optional:
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` - Google OAuth credentials
- `N8N_WEBHOOK_URL` - Your n8n webhook URL

### 3. Set up the database

Make sure MongoDB is running locally or you have a MongoDB Atlas connection string. Then:

```bash
npx prisma generate
npx prisma db push
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
mock-interview-app/
├── src/
│   ├── actions/          # Server actions (business logic)
│   │   └── interview.ts  # Interview CRUD & auth actions
│   ├── app/
│   │   ├── (auth)/       # Auth pages (login, register)
│   │   ├── (dashboard)/  # Protected pages
│   │   │   ├── dashboard/
│   │   │   ├── interview/
│   │   │   │   ├── new/      # New interview config
│   │   │   │   └── [id]/     # Live interview session
│   │   │   ├── history/
│   │   │   └── settings/
│   │   ├── api/          # API routes
│   │   │   ├── auth/
│   │   │   └── register/
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Landing page
│   ├── components/
│   │   ├── ui/           # Reusable UI components
│   │   ├── layout/       # Navbar, sidebar
│   │   ├── interview/    # Interview-specific components
│   │   └── dashboard/    # Dashboard components
│   ├── lib/
│   │   ├── ai.ts         # Google Gemini integration
│   │   ├── auth.config.ts # NextAuth configuration
│   │   ├── prisma.ts     # Prisma client setup
│   │   ├── prompts.ts    # AI system prompts
│   │   └── utils.ts      # Utility functions
│   ├── types/
│   │   └── index.ts      # Shared TypeScript types
│   └── generated/       # Generated Prisma client (node_modules/@prisma/client)
├── prisma/
│   └── schema.prisma     # Database schema
├── n8n-workflow.json     # n8n workflow template
└── vercel.json           # Vercel deployment config
```

## AI Integration

This app uses **Google Gemini 2.0 Flash** via the free API tier. No paid OpenAI subscription required.

### Getting a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Click "Get API Key" and sign in with your Google account
3. Copy your API key and add it to `.env` as `GEMINI_API_KEY`

### Free Tier Limits

The Gemini free tier is generous enough for development and moderate production use:
- **60 requests per minute** for Gemini 2.0 Flash
- Rate limits are per project and subject to change
- Check your quota at [Google AI Studio](https://aistudio.google.com/)

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth authentication |
| `/api/auth/register` | POST | User registration |

## n8n Integration

The app sends a webhook to n8n when an interview is completed. Import `n8n-workflow.json` into your n8n instance to set up the post-processing pipeline which:

1. Receives interview completion data via webhook
2. Analyzes performance and generates recommendations
3. Saves results to a database
4. Sends an email summary (optional)

### Setting up n8n

```bash
# Install n8n
npm install -g n8n

# Start n8n
n8n start
```

1. Open n8n editor at `http://localhost:5678`
2. Import `n8n-workflow.json`
3. Configure database credentials and email settings
4. Activate the workflow
5. Set `N8N_WEBHOOK_URL` in your `.env` to `http://localhost:5678/webhook/`

## Deployment

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push the code to a GitHub repository
2. Import the project in Vercel
3. Configure environment variables in Vercel dashboard:
   - `DATABASE_URL` - MongoDB Atlas connection string
   - `AUTH_SECRET` - Generate a secure random string
   - `GEMINI_API_KEY` - Your Google Gemini API key
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` - (Optional) Google OAuth
   - `NEXT_PUBLIC_APP_URL` - Your production URL

### Production Database

The app uses MongoDB. For production, use MongoDB Atlas:

1. Create a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
2. Get your connection string from the Atlas dashboard
3. Set `DATABASE_URL` in your environment variables
4. Run `npx prisma db push` to sync the schema

**Note:** Prisma with MongoDB requires a replica set (MongoDB Atlas handles this automatically). For local development, run MongoDB as a replica set or use MongoDB Atlas.

## License

MIT
