# Real-Time Chat Application

A modern real-time chat application built with Next.js, Supabase authentication, and Socket.io for instant messaging.
<img width="1829" height="959" alt="image" src="https://github.com/user-attachments/assets/2706b5dc-d97b-4137-a21b-05e0b5f28402" />
<img width="1835" height="909" alt="image" src="https://github.com/user-attachments/assets/cc3537c7-0571-4362-8d9e-be172b9d86fc" />
<img width="1850" height="814" alt="image" src="https://github.com/user-attachments/assets/3ab19bbd-2c41-4788-b072-c195914fee24" />



## Features

- 🔐 **User Authentication** - Secure registration and login with Supabase
- 💬 **Real-time Messaging** - Instant messaging with Socket.io
- 👥 **Online Users** - See who's currently online
- 🔔 **Join/Leave Notifications** - Get notified when users join or leave
- 📝 **Typing Indicators** - See when someone is typing
- 📱 **Responsive Design** - Works on desktop and mobile
- ✨ **Smooth Animations** - Beautiful animations with Framer Motion
- 💾 **Chat History** - Messages are saved and visible when rejoining

## Tech Stack

- **Frontend**: Next.js 15, React, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express, Socket.io
- **Authentication**: Supabase Auth
- **Database**: Supabase PostgreSQL
- **Real-time**: Socket.io

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account and project set up

### Installation

1. **Install frontend dependencies**
   ```bash
   npm install
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

3. **Environment Setup**
   
   The `.env.local` file is already configured with your Supabase credentials:
   - Supabase URL and API keys
   - JWT secret for authentication
   - Gmail app password for email services

### Running the Application

1. **Start the Socket.io server** (in a new terminal):
   ```bash
   cd server
   npm run dev
   ```
   The server will run on `http://localhost:3002`

2. **Start the Next.js frontend** (in another terminal):
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3001` (or 3000 if available)

3. **Open your browser** and navigate to `http://localhost:3001`

## Usage

1. **Register/Login**: Create a new account or login with existing credentials
2. **Chat**: Start sending messages instantly
3. **See Online Users**: View who's currently online in the sidebar
4. **Typing Indicators**: See when others are typing
5. **Notifications**: Get notified when users join or leave

## Project Structure

```
realtime-chat/
├── src/
│   ├── app/
│   │   ├── layout.js       # Root layout
│   │   ├── page.js         # Main page with auth logic
│   │   └── globals.css     # Global styles
│   ├── components/
│   │   ├── AuthForm.jsx    # Login/Register form
│   │   └── ChatRoom.jsx    # Main chat interface
│   └── lib/
│       ├── supabase.js     # Supabase client configuration
│       └── socket.js       # Socket.io client service
├── server/
│   ├── server.js           # Socket.io server
│   └── package.json        # Server dependencies
├── .env.local              # Environment variables
└── package.json            # Frontend dependencies
```

## Database Setup

**IMPORTANT**: Before running the application, you must set up the database:

1. **Run the database schema**: Copy the content from `database/schema.sql` and execute it in your Supabase SQL Editor
2. **Verify tables**: Ensure `profiles`, `chat_rooms`, `messages`, and `user_rooms` tables are created
3. **Check the detailed setup guide**: See `DATABASE_SETUP.md` for complete instructions

## Troubleshooting

1. **Socket connection issues**: Make sure the server is running on port 3002
2. **Authentication issues**: Check Supabase credentials in `.env.local`
3. **Database issues**: Ensure you've run the schema from `database/schema.sql`
4. **Build errors**: Ensure all dependencies are installed

## License

This project is open source and available under the [MIT License](LICENSE).
