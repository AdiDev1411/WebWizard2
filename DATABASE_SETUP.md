# Database Setup Instructions

## 1. Setting up Supabase Database

To set up the database for the real-time chat application, follow these steps:

### Step 1: Access Supabase SQL Editor
1. Go to your Supabase project dashboard
2. Navigate to the "SQL Editor" section
3. Create a new query

### Step 2: Run the Database Schema
Copy and paste the entire content from `database/schema.sql` into the SQL editor and execute it. This will create:

- **profiles** table: User profiles with username, status, avatar
- **chat_rooms** table: Chat rooms (General room created by default)
- **messages** table: Chat messages with timestamps
- **user_rooms** table: User-room relationships

### Step 3: Verify Tables
After running the schema, verify that all tables are created:
- Go to "Table Editor" in Supabase
- You should see: `profiles`, `chat_rooms`, `messages`, `user_rooms`

### Step 4: Check Row Level Security
The schema automatically sets up Row Level Security (RLS) policies to ensure:
- Users can only see messages in rooms they're members of
- Users can update their own profiles
- Public rooms are visible to everyone

## 2. Environment Variables

Make sure your `.env.local` file has all the required variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://evtjhcmgoslzhohenugg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# JWT Secret
JWT_SECRET=your_jwt_secret

# Socket.io Server URL
NEXT_PUBLIC_SOCKET_URL=http://localhost:3002
```

## 3. Features Enabled

Once the database is set up, your chat application will have:

### ✅ **Persistent Chat Storage**
- All messages are saved to Supabase database
- Chat history loads when users rejoin
- Messages persist across sessions

### ✅ **User Management**
- User profiles automatically created on registration
- Online/offline status tracking
- Username display in chat

### ✅ **Real-time Features**
- Instant messaging via Socket.io
- Live online user list
- Typing indicators
- Join/leave notifications

### ✅ **Enhanced UI/UX**
- Dark gradient theme with glassmorphism effects
- Smooth animations with Framer Motion
- Responsive design for all devices
- Beautiful message bubbles and avatars

## 4. Testing

To test the full functionality:

1. **Start the backend server:**
   ```bash
   cd server
   npm run dev
   ```

2. **Start the frontend:**
   ```bash
   npm run dev
   ```

3. **Open multiple browser tabs** to test:
   - Register different users
   - Send messages between users
   - Check online user list updates
   - Verify message persistence by refreshing pages

## 5. Troubleshooting

### Database Issues
- If tables aren't created, check the SQL editor for error messages
- Ensure your Supabase project has sufficient permissions
- Verify RLS policies are enabled

### Connection Issues
- Check that both frontend (port 3001) and backend (port 3002) are running
- Verify environment variables are correct
- Check browser console for any authentication errors

### Real-time Issues
- Ensure Socket.io server is running on port 3002
- Check that CORS settings allow your frontend domain
- Verify Supabase service role key has proper permissions

## 6. Database Schema Overview

```sql
-- User profiles with additional metadata
profiles (id, username, avatar_url, status, last_seen, created_at, updated_at)

-- Chat rooms (General room created by default)
chat_rooms (id, name, description, is_private, created_by, created_at, updated_at)

-- Messages with full conversation history
messages (id, content, user_id, room_id, reply_to, message_type, metadata, created_at, updated_at)

-- User-room relationships for permissions
user_rooms (id, user_id, room_id, role, joined_at, last_read_at)
```

Your chat application is now fully functional with persistent storage, real-time features, and a beautiful modern UI! 🚀