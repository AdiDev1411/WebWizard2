'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Users, LogOut, MessageCircle, Smile } from 'lucide-react'

export default function ChatRoom({ user, onLogout, socket }) {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [onlineUsers, setOnlineUsers] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [typingUsers, setTypingUsers] = useState([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!socket) return

    // Listen for incoming messages
    socket.on('message', (message) => {
      setMessages(prev => [...prev, message])
    })

    // Listen for user join/leave notifications
    socket.on('userJoined', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'notification',
        content: `${data.username} joined the chat`,
        timestamp: new Date().toISOString()
      }])
      setOnlineUsers(data.onlineUsers)
    })

    socket.on('userLeft', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'notification',
        content: `${data.username} left the chat`,
        timestamp: new Date().toISOString()
      }])
      setOnlineUsers(data.onlineUsers)
    })

    // Listen for online users update
    socket.on('onlineUsers', (users) => {
      setOnlineUsers(users)
    })

    // Listen for typing indicators
    socket.on('userTyping', (data) => {
      if (data.userId !== user.id) {
        setTypingUsers(prev => {
          if (!prev.find(u => u.userId === data.userId)) {
            return [...prev, data]
          }
          return prev
        })
      }
    })

    socket.on('userStoppedTyping', (data) => {
      setTypingUsers(prev => prev.filter(u => u.userId !== data.userId))
    })

    // Join the chat room
    socket.emit('joinRoom', {
      userId: user.id,
      username: user.user_metadata?.username || user.email,
      email: user.email
    })

    return () => {
      socket.off('message')
      socket.off('userJoined')
      socket.off('userLeft')
      socket.off('onlineUsers')
      socket.off('userTyping')
      socket.off('userStoppedTyping')
    }
  }, [socket, user])

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !socket) return

    const message = {
      id: Date.now(),
      content: newMessage.trim(),
      userId: user.id,
      username: user.user_metadata?.username || user.email,
      timestamp: new Date().toISOString()
    }

    socket.emit('sendMessage', message)
    setNewMessage('')
    inputRef.current?.focus()
  }

  const handleTyping = () => {
    if (!socket) return
    
    socket.emit('typing', {
      userId: user.id,
      username: user.user_metadata?.username || user.email
    })

    if (!isTyping) {
      setIsTyping(true)
      setTimeout(() => {
        setIsTyping(false)
        socket.emit('stopTyping', {
          userId: user.id,
          username: user.user_metadata?.username || user.email
        })
      }, 1000)
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -40, 0],
              x: [0, 30, 0],
              rotate: [0, 180, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 1.2
            }}
            className={`absolute w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full opacity-40`}
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-cyan-600/10"></div>

      <div className="relative z-10 flex h-screen">
        {/* Sidebar */}
        <motion.div
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-80 bg-white/95 backdrop-blur-xl border-r border-white/20 flex flex-col shadow-2xl"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                Chat Room
              </h1>
              <motion.button
                onClick={onLogout}
                className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <LogOut className="w-5 h-5" />
              </motion.button>
            </div>
            <div className="text-slate-600 font-medium">
              Welcome, {user.user_metadata?.username || user.email.split('@')[0]}
            </div>
          </div>

          {/* Online Users */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 text-lg">
                Online ({onlineUsers.length})
              </h3>
            </div>
            <div className="space-y-3">
              <AnimatePresence>
                {onlineUsers.map((onlineUser, index) => (
                  <motion.div
                    key={onlineUser.userId}
                    initial={{ opacity: 0, x: -20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.9 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-all cursor-pointer group"
                  >
                    <div className="relative">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                        {(onlineUser.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-gray-800 font-semibold truncate">
                        {onlineUser.username}
                        {onlineUser.userId === user.id && (
                          <span className="text-green-600 ml-1">(You)</span>
                        )}
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        Online now
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${
                    message.type === 'notification' 
                      ? 'justify-center'
                      : message.userId === user.id 
                        ? 'justify-end' 
                        : 'justify-start'
                  }`}
                >
                  {message.type === 'notification' ? (
                    <motion.div 
                      className="bg-yellow-100 text-gray-700 px-6 py-3 rounded-full text-sm font-semibold shadow-sm"
                      whileHover={{ scale: 1.05 }}
                    >
                      {message.content}
                    </motion.div>
                  ) : (
                    <motion.div
                      className={`max-w-xs lg:max-w-md px-5 py-4 rounded-3xl shadow-lg ${
                        message.userId === user.id
                          ? 'bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white'
                          : 'bg-white/95 backdrop-blur-sm border border-white/20 text-slate-800'
                      }`}
                      whileHover={{ scale: 1.02 }}
                    >
                      {message.userId !== user.id && (
                        <div className="text-xs font-bold mb-2 text-green-600">
                          {message.username}
                        </div>
                      )}
                      <div className="break-words font-medium">{message.content}</div>
                      <div
                        className={`text-xs mt-2 font-medium ${
                          message.userId === user.id
                            ? 'text-white/80'
                            : 'text-gray-500'
                        }`}
                      >
                        {formatTime(message.timestamp)}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicators */}
            <AnimatePresence>
              {typingUsers.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="flex justify-start"
                >
                  <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border rounded-bl-md">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        {[...Array(3)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{ 
                              opacity: [0.4, 1, 0.4],
                              scale: [1, 1.2, 1]
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              delay: i * 0.2
                            }}
                            className="w-2.5 h-2.5 bg-gray-400 rounded-full"
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-700 font-semibold">
                        {typingUsers.map(u => u.username).join(', ')} typing...
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <motion.div
            initial={{ y: 50 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="p-6 bg-white border-t border-gray-200"
          >
            <form onSubmit={handleSendMessage} className="flex gap-4">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={newMessage}
                  onChange={(e) => {
                    setNewMessage(e.target.value)
                    handleTyping()
                  }}
                  placeholder="Type your message..."
                  className="w-full px-6 py-4 pr-14 border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent focus:bg-white transition-all text-gray-800 placeholder-gray-500"
                />
                <motion.button
                  type="button"
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Smile className="w-5 h-5" />
                </motion.button>
              </div>
              <motion.button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-full font-semibold focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}