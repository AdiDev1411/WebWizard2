const express = require('express')
const http = require('http')
const socketIo = require('socket.io')
const cors = require('cors')
const { createClient } = require('@supabase/supabase-js')

const app = express()
const server = http.createServer(app)

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://evtjhcmgoslzhohenugg.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV2dGpoY21nb3NsemhvaGVudWdnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODk1MDE4MywiZXhwIjoyMDc0NTI2MTgzfQ.ECA-UKFEToihc98pTSiiOrCbj7WMS-eWh2ucJNs1OXs'
)

// Configure CORS for Socket.io
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001"],
    methods: ["GET", "POST"],
    credentials: true
  }
})

app.use(cors())
app.use(express.json())

// Store online users (in-memory for real-time features)
let onlineUsers = new Map()

// API endpoint to get chat history from database
app.get('/api/chat-history/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        profiles:user_id (username, avatar_url)
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw error
    res.json(data.reverse()) // Reverse to show oldest first
  } catch (error) {
    console.error('Error fetching chat history:', error)
    res.status(500).json({ error: 'Failed to fetch chat history' })
  }
})

// Get general room ID
async function getGeneralRoomId() {
  const { data, error } = await supabase
    .from('chat_rooms')
    .select('id')
    .eq('name', 'General')
    .single()

  if (error) {
    console.error('Error getting general room:', error)
    return null
  }
  return data.id
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  // Handle user joining a room
  socket.on('joinRoom', async (userData) => {
    console.log('User joined:', userData)
    
    try {
      // Store user info in memory for real-time features
      onlineUsers.set(socket.id, {
        socketId: socket.id,
        userId: userData.userId,
        username: userData.username,
        email: userData.email
      })

      // Update user status in database
      await supabase
        .from('profiles')
        .update({ 
          status: 'online',
          last_seen: new Date().toISOString()
        })
        .eq('id', userData.userId)

      // Get general room ID
      const generalRoomId = await getGeneralRoomId()
      if (!generalRoomId) {
        console.error('General room not found')
        return
      }

      // Join the general room
      socket.join('general')

      // Ensure user is member of general room
      await supabase
        .from('user_rooms')
        .upsert({
          user_id: userData.userId,
          room_id: generalRoomId
        })

      // Get and send chat history from database
      const { data: messages } = await supabase
        .from('messages')
        .select(`
          *,
          profiles:user_id (username, avatar_url)
        `)
        .eq('room_id', generalRoomId)
        .order('created_at', { ascending: false })
        .limit(50)

      if (messages) {
        socket.emit('chatHistory', messages.reverse())
      }

      // Notify all users about the new user
      socket.to('general').emit('userJoined', {
        username: userData.username,
        onlineUsers: Array.from(onlineUsers.values())
      })

      // Send updated online users list to all users
      io.to('general').emit('onlineUsers', Array.from(onlineUsers.values()))

    } catch (error) {
      console.error('Error in joinRoom:', error)
    }
  })

  // Handle sending messages
  socket.on('sendMessage', async (messageData) => {
    console.log('Message received:', messageData)
    
    try {
      const generalRoomId = await getGeneralRoomId()
      if (!generalRoomId) {
        console.error('General room not found')
        return
      }

      // Save message to database
      const { data: savedMessage, error } = await supabase
        .from('messages')
        .insert({
          content: messageData.content,
          user_id: messageData.userId,
          room_id: generalRoomId,
          message_type: 'text'
        })
        .select(`
          *,
          profiles:user_id (username, avatar_url)
        `)
        .single()

      if (error) {
        console.error('Error saving message:', error)
        return
      }

      // Broadcast message to all users in the room
      const messageToSend = {
        id: savedMessage.id,
        content: savedMessage.content,
        userId: savedMessage.user_id,
        username: savedMessage.profiles.username,
        timestamp: savedMessage.created_at,
        room: 'general'
      }

      io.to('general').emit('message', messageToSend)

    } catch (error) {
      console.error('Error in sendMessage:', error)
    }
  })

  // Handle typing indicators
  socket.on('typing', (userData) => {
    socket.to('general').emit('userTyping', userData)
  })

  socket.on('stopTyping', (userData) => {
    socket.to('general').emit('userStoppedTyping', userData)
  })

  // Handle user disconnection
  socket.on('disconnect', async () => {
    console.log('User disconnected:', socket.id)
    
    const user = onlineUsers.get(socket.id)
    if (user) {
      try {
        // Update user status in database
        await supabase
          .from('profiles')
          .update({ 
            status: 'offline',
            last_seen: new Date().toISOString()
          })
          .eq('id', user.userId)

        // Remove user from online users
        onlineUsers.delete(socket.id)

        // Notify other users about user leaving
        socket.to('general').emit('userLeft', {
          username: user.username,
          onlineUsers: Array.from(onlineUsers.values())
        })

        // Send updated online users list
        io.to('general').emit('onlineUsers', Array.from(onlineUsers.values()))

      } catch (error) {
        console.error('Error updating user status on disconnect:', error)
      }
    }
  })
})

const PORT = process.env.PORT || 3002

server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`)
  console.log(`Chat history API available at http://localhost:${PORT}/api/chat-history`)
})