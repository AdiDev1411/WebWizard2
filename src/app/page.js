'use client'

import { useState, useEffect } from 'react'
import { supabase, chatService } from '../lib/supabase'
import { socketService } from '../lib/socket'
import AuthForm from '../components/AuthForm'
import ChatRoom from '../components/ChatRoom'

export default function Home() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authLoading, setAuthLoading] = useState(false)
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    // Check if user is already logged in
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)
      setLoading(false)

      if (session?.user) {
        try {
          // Ensure user profile exists
          await chatService.getOrCreateProfile(session.user)
          
          // Connect to socket when user is authenticated
          const socketConnection = socketService.connect()
          setSocket(socketConnection)
        } catch (error) {
          console.error('Error setting up user session:', error)
        }
      }
    }

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user || null)
        
        if (session?.user) {
          try {
            // Ensure user profile exists
            await chatService.getOrCreateProfile(session.user)
            
            // Connect to socket when user logs in
            const socketConnection = socketService.connect()
            setSocket(socketConnection)
          } catch (error) {
            console.error('Error setting up user session:', error)
          }
        } else {
          // Disconnect socket when user logs out
          socketService.disconnect()
          setSocket(null)
        }
      }
    )

    return () => {
      subscription.unsubscribe()
      socketService.disconnect()
    }
  }, [])

  const handleLogin = async (email, password) => {
    setAuthLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        alert(error.message)
      }
    } catch (error) {
      alert('An error occurred during login')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleRegister = async (email, password, username) => {
    setAuthLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username,
          }
        }
      })

      if (error) {
        alert(error.message)
      } else {
        alert('Check your email for the confirmation link!')
      }
    } catch (error) {
      alert('An error occurred during registration')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      // Disconnect socket before logging out
      socketService.disconnect()
      setSocket(null)
      
      const { error } = await supabase.auth.signOut()
      if (error) {
        alert(error.message)
      }
    } catch (error) {
      alert('An error occurred during logout')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-white text-xl font-semibold">Loading your chat...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <AuthForm
        onLogin={handleLogin}
        onRegister={handleRegister}
        loading={authLoading}
      />
    )
  }

  return (
    <ChatRoom
      user={user}
      onLogout={handleLogout}
      socket={socket}
    />
  )
}
