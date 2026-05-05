import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import PeerVideos from './PeerVideos'

// Mock peers array — replace with your real peers state
const MOCK_PEERS = [1, 2, 3, 4, 5, 6, 7, 8, 9]


const VideoStrip = ({ peers, onExpand }) => {
  const visible = peers.slice(0, 3)
  const remaining = peers.length - 3

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-900/80 backdrop-blur rounded-2xl w-fit">
      {visible.map((peer, i) => (
        <div key={i} className="w-36 h-24 rounded-xl overflow-hidden border border-white/20">
          <PeerVideos />
        </div>
      ))}

      {/* Expand Button */}
      <button
        onClick={onExpand}
        className="flex flex-col items-center justify-center w-16 h-24 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all gap-1"
      >
        <span className="text-xl">›</span>
        {remaining > 0 && (
          <span className="text-xs font-semibold">+{remaining}</span>
        )}
        <span className="text-[10px] text-white/60">All</span>
      </button>
    </div>
  )
}

const AllVideosModal = ({ peers, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 rounded-2xl p-6 w-[90vw] max-w-4xl max-h-[85vh] flex flex-col shadow-2xl border border-white/10">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-white font-semibold text-lg">
            All Participants
            <span className="ml-2 text-sm text-white/50 font-normal">({peers.length})</span>
          </h2>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-2xl leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Grid of all videos */}
        <div className="overflow-y-auto flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {peers.map((peer, i) => (
              <div key={i} className="rounded-xl overflow-hidden border border-white/10 aspect-video bg-gray-800">
                <PeerVideos />
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-5 self-end bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl text-sm transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}

const ChatMeeting = () => {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [showAllVideos, setShowAllVideos] = useState(false)
  const socket = useRef(null)
  const { id } = useParams()
  const navigate = useNavigate()

  useEffect(function () {
    socket.current = io('http://localhost:5000')
    socket.current.emit('join-room', id)

    socket.current.on('msg-read', msg => {
      setMessages(prev => [...prev, { role: 'other', message: msg }])
    })

    return () => {
      socket.current.disconnect()
    }
  }, [id])

  const handleChatMessage = () => {
    socket.current.emit('send-msg', id, message)
    setMessages([...messages, { role: 'user', message: message }])
    setMessage('')
  }

  const handleLeave = () => {
    socket.current.emit('leave-room', id)
    navigate('/')
  }

  return (
    <div className='min-h-screen bg-gray-100 flex flex-col'>
      {/* Header */}
      <div className='bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-md'>
        <h1 className='text-xl font-bold'>Chat Meeting</h1>
        <span className='bg-white text-blue-600 px-4 py-1 rounded-full text-sm font-semibold'>
          Room ID: {id}
        </span>
      </div>

      {/* Main Layout */}
      <div className='flex flex-1 overflow-hidden'>
        {/* Video Section */}
        <div className='flex-1 bg-black flex flex-col items-center justify-between relative p-4'>

          {/* Main Screen Placeholder */}
          <div className='flex-1 flex items-center justify-center text-white text-xl font-semibold w-full'>
            Video Screen
          </div>

          {/* Compact Video Strip — bottom center */}
          <VideoStrip peers={MOCK_PEERS} onExpand={() => setShowAllVideos(true)} />

          {/* Self Video */}
          <div className='absolute bottom-20 right-4 w-44 h-32 bg-gray-800 rounded-xl border-2 border-white flex items-center justify-center text-white text-sm'>
            Your Camera
          </div>
        </div>

        {/* Chat Sidebar */}
        <div className='w-80 bg-white border-l flex flex-col'>
          <div className='p-4 border-b font-semibold text-lg'>Live Chat</div>

          <div className='flex-1 overflow-y-auto p-4 space-y-3'>
            {messages.length !== 0 ? (
              messages.map((item, index) =>
                item.role === 'user' ? (
                  <div key={index} className='bg-blue-500 text-white p-3 rounded-xl w-fit max-w-xs ml-auto'>
                    {item.message}
                  </div>
                ) : (
                  <div key={index} className='bg-gray-100 p-3 rounded-xl w-fit max-w-xs'>
                    {item.message}
                  </div>
                )
              )
            ) : (
              <p>No Messages Yet</p>
            )}
          </div>

          <div className='p-4 border-t flex gap-2'>
            <input
              type='text'
              placeholder='Type message...'
              value={message}
              onChange={e => setMessage(e.target.value)}
              className='flex-1 border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500'
            />
            <button
              onClick={handleChatMessage}
              className='bg-blue-600 text-white px-5 rounded-xl hover:bg-blue-700'
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className='bg-white border-t px-6 py-4 flex justify-center gap-4'>
        <button onClick={handleLeave} className='bg-red-500 text-white px-5 py-2 rounded-xl hover:bg-red-600'>
          Leave
        </button>
        <button className='bg-gray-700 text-white px-5 py-2 rounded-xl hover:bg-gray-800'>Mic</button>
        <button className='bg-gray-700 text-white px-5 py-2 rounded-xl hover:bg-gray-800'>Camera</button>
      </div>

      {/* All Videos Modal */}
      {showAllVideos && (
        <AllVideosModal peers={MOCK_PEERS} onClose={() => setShowAllVideos(false)} />
      )}
      
    </div>
  )
}

export default ChatMeeting