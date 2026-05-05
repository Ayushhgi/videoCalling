import './App.css'
import { Routes, Route } from 'react-router-dom';
import Home from './pages/home'
import ChatMeeting from './pages/chatMeeting';

function App() {
  return (
    <>
      
        <Routes>
         <Route path='/' element={<Home />} />
          <Route path=':id' element={<ChatMeeting/>} />
        </Routes>
    
    </>
  )
}

export default App
