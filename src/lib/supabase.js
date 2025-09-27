import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database helper functions
export const chatService = {
  // Get or create user profile
  async getOrCreateProfile(user) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error && error.code === 'PGRST116') {
      // Profile doesn't exist, create it
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          username: user.user_metadata?.username || user.email.split('@')[0],
          status: 'online'
        })
        .select()
        .single()

      if (createError) throw createError
      return newProfile
    }

    if (error) throw error
    return data
  },

  // Get general chat room
  async getGeneralRoom() {
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .eq('name', 'General')
      .single()

    if (error) throw error
    return data
  },

  // Join user to general room
  async joinGeneralRoom(userId, roomId) {
    const { error } = await supabase
      .from('user_rooms')
      .upsert({
        user_id: userId,
        room_id: roomId
      })

    if (error) throw error
  },

  // Save message to database
  async saveMessage(messageData) {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        content: messageData.content,
        user_id: messageData.user_id,
        room_id: messageData.room_id,
        message_type: messageData.message_type || 'text'
      })
      .select(`
        *,
        profiles:user_id (username, avatar_url)
      `)
      .single()

    if (error) throw error
    return data
  },

  // Get chat history
  async getChatHistory(roomId, limit = 50) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        profiles:user_id (username, avatar_url)
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data.reverse() // Reverse to show oldest first
  },

  // Get online users
  async getOnlineUsers(roomId) {
    const { data, error } = await supabase
      .from('user_rooms')
      .select(`
        profiles:user_id (
          id,
          username,
          avatar_url,
          status,
          last_seen
        )
      `)
      .eq('room_id', roomId)

    if (error) throw error
    return data.map(item => item.profiles).filter(profile => profile.status === 'online')
  },

  // Update user status
  async updateUserStatus(userId, status) {
    const { error } = await supabase
      .from('profiles')
      .update({ 
        status,
        last_seen: new Date().toISOString()
      })
      .eq('id', userId)

    if (error) throw error
  },

  // Subscribe to new messages
  subscribeToMessages(roomId, callback) {
    return supabase
      .channel(`messages:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`
        },
        async (payload) => {
          // Get the complete message with profile data
          const { data } = await supabase
            .from('messages')
            .select(`
              *,
              profiles:user_id (username, avatar_url)
            `)
            .eq('id', payload.new.id)
            .single()

          callback(data)
        }
      )
      .subscribe()
  }
}