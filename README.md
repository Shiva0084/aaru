# Digital Love Diary 💕

A beautiful, private digital diary application for couples to share memories, count down to special dates, and build their love story together.

## Features (Step by Step)

✅ **Step 1:** Proposal & Activation page
- Partner names entry
- Timestamp capture on "Yes" button
- Page lock and redirect to /home

🔄 **Step 2:** Authentication system (In Progress)
- User signup/login
- JWT tokens
- Route protection

🔄 **Step 3:** Global theme system
- Dark/Light mode with React context
- CSS variables
- Instant reflection on all pages

🔄 **Steps 4-10:** Additional features coming soon

## Project Structure

```
website/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts (Theme, Auth)
│   │   ├── styles/         # CSS files
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                 # Node.js + Express backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── db.js               # MongoDB connection
│   ├── server.js           # Express server
│   └── package.json
└── README.md
```

## Tech Stack

- **Frontend:** React 18, React Router, Framer Motion, Leaflet.js
- **Backend:** Node.js, Express, MongoDB Atlas
- **Authentication:** JWT
- **Styling:** CSS Variables, CSS3 Animations

## Setup Instructions

### Prerequisites
- Node.js 16+
- MongoDB Atlas account & connection string
- npm or yarn

### Backend Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create `.env` file:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/love-diary
PORT=5000
JWT_SECRET=your_super_secret_jwt_key
CORS_ORIGIN=http://localhost:3000
```

3. Start server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. Install dependencies:
```bash
cd client
npm install
```

2. Start React app:
```bash
npm start
```

App runs on `http://localhost:3000`

## API Endpoints (Step 1)

### Proposal Routes
- `POST /api/proposal/accept` - Accept proposal and set timestamp
- `GET /api/proposal/status` - Check if proposal accepted

## Next Steps

After Step 1 is working:
1. Test the proposal page locally
2. Confirm backend and frontend communication
3. Move to Step 2: Authentication System

## Design Notes

- **Color Scheme:** Soft pink (#e91e63), gradients, romantic aesthetic
- **Typography:** Clean sans-serif with letter-spacing
- **Animations:** Smooth transitions, Framer Motion for interactive elements
- **Responsive:** Mobile-first approach with media queries
- **Theme:** CSS variables for instant theme switching

## Notes for Development

- Each step must be fully functional before moving to the next
- All components use React hooks (no class components)
- Global theme system uses React Context API
- All routes are protected by authentication in future steps
- Database structure already prepared for all features

---

Built with ❤️ for couples who love technology
