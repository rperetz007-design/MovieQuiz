# Movie Quiz Application 🎬

A dynamic and customizable multiplayer movie quiz game that offers an engaging, interactive experience with flexible gameplay mechanics and responsive design.

## Features

### 🎮 Game Modes
- **Single Player**: Play solo with customizable quiz lengths
- **Multiplayer**: Compete with 2-7 players in turn-based rounds
- **Leaderboard**: View rankings and player statistics

### 🎵 Audio-Based Gameplay
- 10-second movie audio clips
- Multiple choice questions (4 options)
- Real-time score tracking
- Progress indicators

### 📊 Quiz Options
- **Quiz Lengths**: Choose from 5, 10, 20, or 50 questions
- **Difficulty Levels**: Various movie clips with different complexity
- **Random Order**: Questions shuffled for each game

### 🏆 Leaderboard System
- Player rankings based on total score and accuracy
- Comprehensive statistics (total questions, correct answers, percentile)
- Real-time leaderboard updates
- Individual player performance tracking

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and build
- **Tailwind CSS** for styling
- **Radix UI** components with shadcn/ui
- **TanStack Query** for server state management
- **Wouter** for client-side routing

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **Drizzle ORM** with PostgreSQL

### Database
- **Supabase** (PostgreSQL)
- User authentication and score tracking
- Movie clips and titles storage

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**:
```bash
git clone https://github.com/yourusername/movie-quiz-app.git
cd movie-quiz-app
```

2. **Install dependencies**:
```bash
npm install
```

3. **Set up Supabase**:
   - Create a new Supabase project
   - Update the Supabase URL and key in `server/routes.ts`
   - Run the SQL setup commands (see Database Setup section)

4. **Start the development server**:
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

## Database Setup

### SQL Commands

Run these commands in your Supabase SQL Editor:

```sql
-- Create user_scores table
create table public.user_scores (
  id integer not null,
  username text not null,
  clip_id integer null,
  answer text not null,
  is_correct boolean not null,
  timestamp timestamp with time zone null default now(),
  constraint user_scores_pkey primary key (id),
  constraint user_scores_clip_id_fkey foreign key (clip_id) references movie_clips (id) on delete cascade
);

-- Create movie_titles table
create table if not exists public.movie_titles (
  id serial primary key,
  title text not null
);

-- Disable RLS for both tables
alter table user_scores disable row level security;
alter table movie_titles disable row level security;
```

## Project Structure

```
movie-quiz-app/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and API clients
├── server/                 # Backend Express server
│   ├── routes.ts           # API routes
│   └── index.ts            # Server entry point
├── shared/                 # Shared types and schemas
└── package.json
```

## API Endpoints

- `GET /api/movie-clips` - Fetch movie audio clips
- `GET /api/movie-titles` - Fetch movie titles for distractors
- `POST /api/user-scores` - Save user quiz scores
- `GET /api/user-scores/:username` - Get user's scores
- `GET /api/leaderboard` - Get all player rankings
- `GET /api/player-rank/:username` - Get specific player rank

## Mobile Support

The application is fully responsive and optimized for:
- Touch-friendly controls
- Mobile audio playback
- Responsive layouts
- Progressive Web App (PWA) capabilities

## Deployment

### Using Replit
1. Fork this repository on Replit
2. Configure your Supabase credentials
3. Click "Deploy" in the Replit interface

### Manual Deployment
1. Build the application: `npm run build`
2. Deploy both client and server to your hosting platform
3. Configure environment variables for production

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Changelog

- **v1.3.0** - Added comprehensive leaderboard system with player rankings
- **v1.2.0** - Implemented multiplayer mode with turn-based gameplay
- **v1.1.0** - Added customizable quiz lengths and improved error handling
- **v1.0.0** - Initial release with single-player mode and audio-based quiz