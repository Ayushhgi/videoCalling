import React from 'react'
import { useEffect } from 'react'
import { useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { io } from 'socket.io-client'

const Home = () => {
  const localVideoref = useRef(null)
  const [userName, setUserName] = useState('')
  const [roomId, setRoomId] = useState('')
  const [videoAvailable, setVideoAvailable] = useState(true)
  const [audioAvailable, setAudioAvailable] = useState(true)
  const [diplayAvailable, setDiplayAvailable] = useState(true)
  const navigate = useNavigate()

  const handleSubmit = e => {
    e.preventDefault()
    navigate(`/${roomId}`)
  }
  
  // socket.emit('')
  
  useEffect(() => {
    getPermission()
  }, [])

  const getPermission = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({
        video: true
      })

      if (videoPermission) {
        setVideoAvailable(true)
      } else {
        setVideoAvailable(false)
      }

      const audioPermission = await navigator.mediaDevices.getUserMedia({
        audio: true
      })

      if (audioPermission) {
        setAudioAvailable(true)
      } else {
        setAudioAvailable(false)
      }

      if (navigator.mediaDevices.getDisplayMedia) {
        setDiplayAvailable(true)
      } else {
        setDiplayAvailable(false)
      }

      if (videoAvailable || audioAvailable) {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoAvailable,
          audio: audioAvailable
        })
        console.log(userMediaStream)
        if (userMediaStream) {
          window.localStream = userMediaStream
          if (localVideoref.current) {
            localVideoref.current.srcObject = userMediaStream
          }
        }
      }
    } catch (error) {
      console.log('error in accessing media', error)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <form
        className='bg-white shadow-lg rounded-2xl p-8 w-full max-w-md space-y-5'
        onSubmit={handleSubmit}
      >
        <input
          className='w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500'
          type='text'
          value={userName}
          onChange={e => {
            setUserName(e.target.value)
          }}
          placeholder='UserName'
        />
        <input
          className='w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500'
          type='text'
          value={roomId}
          onChange={e => {
            setRoomId(e.target.value)
          }}
          placeholder='Room Id'
        />
        <video
          ref={localVideoref}
          autoPlay
          playsInline
          muted
         className='w-full h-73 bg-blue-100 rounded transform scale-x-[-1]'
        />
        <button
          className='w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition duration-300'
          type='submit'
        >
          Join
        </button>
      </form>
    </div>
  )
}

export default Home
