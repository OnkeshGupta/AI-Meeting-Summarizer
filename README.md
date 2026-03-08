# 🧠 MeetMind — AI Meeting Summarizer

A production-ready full-stack web application that uses GPT-4o to transform meeting transcripts into structured summaries, key points, action items, and decisions.

---

## 📁 Folder Structure

```
ai-meeting-summarizer/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Register, login, getMe
│   │   └── meetingController.js # CRUD + AI processing
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   └── errorHandler.js      # Global error handling
│   ├── models/
│   │   ├── User.js              # User schema + bcrypt
│   │   └── Meeting.js           # Meeting schema
│   ├── routes/
│   │   ├── authRoutes.js        # POST /auth/register, /auth/login
│   │   └── meetingRoutes.js     # Meeting CRUD endpoints
│   ├── services/
│   │   └── openaiService.js     # OpenAI API integration
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Express app entry point
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── auth/
    │   │   │   ├── layout.js
    │   │   │   ├── login/page.js
    │   │   │   └── register/page.js
    │   │   ├── dashboard/
    │   │   │   ├── layout.js            # Sidebar + auth guard
    │   │   │   ├── page.js              # Meeting list + search
    │   │   │   └── meetings/
    │   │   │       ├── new/page.js      # Upload/paste transcript
    │   │   │       └── [id]/page.js     # AI summary view
    │   │   ├── globals.css
    │   │   ├── layout.js               # Root layout + fonts
    │   │   └── page.js                 # Landing page
    │   └── lib/
    │       ├── api.js                  # Axios client + interceptors
    │       └── auth.js                 # Auth context + hook
    ├── .env.local.example
    ├── next.config.js
    ├── package.json
    ├── postcss.config.js
    └── tailwind.config.js
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- OpenAI API key with GPT-4 access

---

### 1. Clone & Install

```bash
git clone <repo-url>
cd ai-meeting-summarizer

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### 2. Backend Environment Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-meeting-summarizer
JWT_SECRET=your_long_random_secret_key_here_make_it_64_chars_minimum
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-api-key
FRONTEND_URL=http://localhost:3000
```

---

### 3. Frontend Environment Setup

```bash
cd frontend
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

### 4. MongoDB Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Edition
# macOS:
brew tap mongodb/brew && brew install mongodb-community
brew services start mongodb-community

# Ubuntu:
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud - Recommended for Production)**
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`

---

### 5. Run the Application

**Start Backend:**
```bash
cd backend
npm run dev   # Development (nodemon)
# or
npm start     # Production
```

**Start Frontend:**
```bash
cd frontend
npm run dev
```

App runs at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create new account | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Meetings
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/meetings/create` | Create + process meeting | ✅ |
| GET | `/api/meetings` | List user's meetings | ✅ |
| GET | `/api/meetings/:id` | Get meeting details | ✅ |
| POST | `/api/meetings/:id/retry` | Retry failed AI processing | ✅ |
| DELETE | `/api/meetings/:id` | Delete meeting | ✅ |

### Request/Response Examples

**POST /api/auth/register**
```json
// Request
{
  "name": "Alex Johnson",
  "email": "alex@company.com",
  "password": "securepassword"
}

// Response 201
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1...",
    "user": { "id": "...", "name": "Alex Johnson", "email": "alex@company.com" }
  }
}
```

**POST /api/meetings/create**
```json
// Request (with Authorization: Bearer <token>)
{
  "title": "Q4 Planning Meeting",
  "transcript": "Sarah: Let's review our Q4 targets...",
  "inputType": "paste"
}

// Response 201
{
  "success": true,
  "data": {
    "meeting": {
      "_id": "...",
      "status": "processing",
      "title": "Q4 Planning Meeting"
    }
  }
}
```

---

## 🗄️ Database Schema

### Users Collection
```js
{
  _id: ObjectId,
  name: String,          // Required, 2-50 chars
  email: String,         // Required, unique, lowercase
  password: String,      // bcrypt hashed, never returned
  createdAt: Date,
  updatedAt: Date
}
```

### Meetings Collection
```js
{
  _id: ObjectId,
  userId: ObjectId,      // Ref to User
  title: String,         // Required
  transcript: String,    // Raw meeting text
  summary: String,       // AI-generated
  keyPoints: [String],   // AI-generated array
  actionItems: [{
    task: String,
    assignee: String,
    priority: 'high' | 'medium' | 'low'
  }],
  decisions: [String],   // AI-generated array
  status: 'pending' | 'processing' | 'completed' | 'failed',
  errorMessage: String,  // Set on failure
  inputType: 'paste' | 'upload' | 'manual',
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🤖 OpenAI Integration

The app uses `gpt-4o-mini` for cost-efficient processing:

```js
// services/openaiService.js
const response = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  response_format: { type: 'json_object' },  // Forces JSON output
  temperature: 0.3,                           // Low = consistent output
  messages: [{ role: 'user', content: prompt }]
});
```

**Retry logic:** Up to 2 automatic retries with exponential backoff.  
**Async processing:** AI runs in background after meeting is created, frontend polls for status.

---

## 🔒 Security Features

- **Passwords**: bcrypt with 12 salt rounds
- **JWT**: HS256 signed tokens, 7-day expiry
- **Rate limiting**: 100 req/15min globally, 10 req/15min for auth
- **Helmet.js**: Security HTTP headers
- **CORS**: Restricted to frontend origin
- **Input validation**: express-validator on all inputs
- **Authorization**: All meeting queries filter by userId

---

## 🏗️ Production Deployment

### Backend (e.g. Railway, Render, Fly.io)
```bash
cd backend
npm start
# Set all .env variables in your hosting platform
```

### Frontend (e.g. Vercel)
```bash
cd frontend
npm run build
# Set NEXT_PUBLIC_API_URL to your deployed backend URL
```

---

## 📝 Environment Variables Reference

### Backend (.env)
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 5000) |
| `MONGODB_URI` | MongoDB connection string | ✅ |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | ✅ |
| `JWT_EXPIRES_IN` | Token expiry (e.g. 7d) | No (default: 7d) |
| `OPENAI_API_KEY` | OpenAI API key | ✅ |
| `FRONTEND_URL` | Frontend URL for CORS | ✅ |

### Frontend (.env.local)
| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | ✅ |
