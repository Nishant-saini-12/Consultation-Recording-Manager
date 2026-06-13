# Consultation Recording Manager

A complete, production-ready full-stack web application designed for consultants (astrologers, doctors, lawyers, counselors, mentors, etc.) to manage client consultations, upload audio/video recordings, stream media inside customized built-in players, and generate AI-powered transcripts and structured summaries.

---

## Features

### 🔐 Security & Auth System
- **Role-Based Access Control**: Strict segregation of Consultant and Admin dashboards. Admins are restricted to platform monitoring and cannot upload files or trigger AI processing. Consultants are restricted to managing their own scoped data.
- **Consultant Suspension**: Admins can edit, disable/suspend, or delete consultant accounts. Suspended consultants are blocked from logging in or calling API endpoints immediately.
- **Secure Authentication**: JWT-based protected client and API routing.
- **Database Encryptions**: Password hashing using `bcryptjs`.
- **System Safeguards**: API request rate limiters, Helmet headers, and backend role-guard middlewares.

### 📅 Consultation Management
- Complete **CRUD operations** on client appointments.
- **Table Controls**: Dynamic global search, sorting, and pagination.
- Cascade deletes associated recordings when a consultation is removed.

### 📂 Audio & Video Library
- **Cloudinary Storage**: Automated media file uploading (supports mp3, wav, m4a, mp4, mov).
- **Built-in custom player**: Volume controls, seek slider, play/pause toggles, and skips.
- **Local Disk Fallback**: Seamlessly saves files to the server statically if Cloudinary credentials are omitted.

### 🧠 AI Analytics & Summarizer
- **Automated transcription**: Fast translations from Groq Whisper (`whisper-large-v3`) or OpenAI.
- **AI-Powered Summaries**: Generates key points, action items, recommendations, and final notes using Llama3 or GPT models.
- **Mock Fallback**: Automatically simulates AI transcripts and summaries if API keys are missing.

### 📊 Admin Analytics Dashboard
- Comprehensive metrics display of overall users, consults, and recordings.
- Visual statistics utilizing **Recharts** charts showing monthly uploads, consultations, client activities, and AI utilization.

---

## Technology Stack

### Frontend
- **React.js** (Vite template)
- **Tailwind CSS** (curated theme colors, custom glassmorphism)
- **React Router v6**
- **Axios** (interceptor injected token authorizations)
- **Recharts** & **Lucide React**
- **React Toastify** (notifications)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **Multer** + **Cloudinary SDK**
- **JWT** + **bcryptjs**

---

## Folder Structure

```
Consultation Recording Manager/
├── backend/
│   ├── config/             # DB & Cloudinary credentials
│   ├── controllers/        # Express handlers (auth, consult, recording, admin)
│   ├── middleware/         # Auth, upload (multer), and error interceptors
│   ├── models/             # Mongoose schemas (User, Consultation, Recording)
│   ├── routes/             # Endpoints map
│   ├── services/           # aiService.js (Whisper & LLM integration)
│   ├── utils/              # JWT helpers
│   ├── uploads/            # Temporary disk storage (fallback static host)
│   ├── .env                # Server keys
│   ├── server.js           # Server starter and seeder
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     # UI components (player, modals, charts)
    │   ├── context/        # Session and Theme contexts
    │   ├── layouts/        # Layout wrappers
    │   ├── pages/          # Login, Register, Dashboards
    │   ├── services/       # Client api axios requests
    │   ├── App.jsx         # Routing definition
    │   ├── main.jsx
    │   └── index.css       # Tailwind directives & glass styles
    ├── index.html
    └── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or a remote MongoDB Atlas URL)

### 1. Configure the Backend
Navigate to the `backend` folder, install packages, and set up your `.env`:
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory (values can be left blank to trigger fallbacks):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/consultation-manager
JWT_SECRET=super_secret_jwt_signing_key_change_me_in_production

# Cloudinary (Optional: If missing, uploaded files are stored in backend/uploads/)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# AI (Optional: If missing, mock summaries and transcripts are generated)
GROQ_API_KEY=
OPENAI_API_KEY=
```

### 2. Configure the Frontend
Navigate to the `frontend` folder and install packages:
```bash
cd ../frontend
npm install
```

---

## Running the Application

### Start the Backend Server
```bash
cd backend
npm run dev
```
*Note: On startup, the server automatically seeds a default system admin account if none exists:*
- **Admin Email**: `admin@recordingmanager.com`
- **Admin Password**: `adminpassword123`

### Start the Frontend Dev Client
```bash
cd frontend
npm run dev
```
Open your browser at [http://localhost:5173](http://localhost:5173).

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new Consultant/Admin.
- `POST /api/auth/login` - Authenticate and get JWT.
- `GET /api/auth/profile` - Fetch current user credentials.

### Consultations (Protected)
- `GET /api/consultations` - Search, sort, paginate consultations.
- `POST /api/consultations` - Create consultation record.
- `PUT /api/consultations/:id` - Update details.
- `DELETE /api/consultations/:id` - Delete record (cascades associated recording assets).

### Recordings (Protected)
- `POST /api/recordings/upload` - Upload file (multer) to Cloudinary or local uploads.
- `GET /api/recordings` - Search and list records.
- `DELETE /api/recordings/:id` - Delete recording file.
- `POST /api/recordings/:id/transcript` - Generate AI transcript using Whisper.
- `POST /api/recordings/:id/summary` - Generate AI summary card components.

### Admin Panel (Protected Admin Only)
- `GET /api/admin/users` - Directory listing of all registered users.
- `GET /api/admin/analytics` - Aggregated platform statistics (recharts aggregations).
- `GET /api/admin/consultants` - List all consultants with their aggregated stats (total consultations and recordings).
- `POST /api/admin/consultants` - Create a new consultant user account.
- `PUT /api/admin/consultants/:id` - Edit a consultant's name, email, or toggle their status (`active`/`disabled`).
- `DELETE /api/admin/consultants/:id` - Delete a consultant and cascade delete all their consultations and recording assets.
