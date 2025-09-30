// Removed emoji picker import
import React, { useState, useEffect, useRef } from 'react';
import Picker from 'emoji-picker-react';
import { connectWS } from './ws';
// import { connectWS } from './ws';
function App() {
  const [typingUser, setTypingUser] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  // Removed emoji picker state
  const socketRef = useRef(null);

  useEffect(() => {
    if (loggedIn) {
      socketRef.current = connectWS();
      socketRef.current.emit('login', username);
      socketRef.current.on('chat message', (msg) => {
        setMessages((prev) => [...prev, msg]);
        // Removed highlight and notification logic (undefined)
      });
      socketRef.current.on('online users', (users) => {
        setOnlineUsers(users);
      });
      socketRef.current.on('typing', (user) => {
        setTypingUser(user);
        setTimeout(() => setTypingUser(''), 1500);
      });
      return () => {
        socketRef.current.disconnect();
      };
    }
  }, [loggedIn, username]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setLoggedIn(true);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      const now = new Date();
      const time = now.toLocaleTimeString();
      const date = now.toLocaleDateString();
      socketRef.current.emit('chat message', {
        username,
        text: input,
        time,
        date,
      });
      setInput('');
    }
  };
  // Removed emoji picker handler

  if (!loggedIn) {
    return (
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100vh',background:'linear-gradient(135deg,#e0eafc,#cfdef3)'}}>
        <div style={{background:'#fff',padding:'2.5rem 2rem',borderRadius:'12px',boxShadow:'0 4px 24px rgba(0,0,0,0.08)',minWidth:'320px'}}>
          <h2 style={{marginBottom:'1.5rem',color:'#007bff',textAlign:'center'}}>Welcome to ChatApp</h2>
          <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:'1.2rem'}}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              style={{padding:'0.75rem',fontSize:'1.1rem',borderRadius:'6px',border:'1px solid #b3c2d4'}}
              autoFocus
            />
            <button type="submit" style={{padding:'0.75rem',fontSize:'1.1rem',borderRadius:'6px',background:'linear-gradient(90deg,#007bff,#00c6ff)',color:'#fff',border:'none',fontWeight:'bold',letterSpacing:'1px'}}>Login</button>
          </form>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    setLoggedIn(false);
    setUsername('');
    setMessages([]);
    setOnlineUsers([]);
  };
  const handleInputChange = (e) => {
  setInput(e.target.value);
  if (socketRef.current && e.target.value) {
    socketRef.current.emit('typing', username);
  }
};

  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',minHeight:'100vh',background:'linear-gradient(135deg,#e0eafc,#cfdef3)',padding:'2vw'}}>
      <div style={{background:'#fff',padding:'2.5rem 2rem',borderRadius:'16px',boxShadow:'0 4px 24px rgba(0,0,0,0.08)',width:'100%',maxWidth:'650px',display:'flex',flexDirection:'column',height:'80vh',minWidth:'320px'}}>
        {/* Header + Online Users */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem'}}>
          <div style={{fontWeight:'bold',fontSize:'1.3rem',color:'#007bff'}}>ChatApp</div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end'}}>
            <div style={{display:'flex',alignItems:'center',gap:'0.5rem'}}>
              <span style={{width:'10px',height:'10px',borderRadius:'50%',background:'#00c853',display:'inline-block'}}></span>
              <span style={{fontSize:'0.95rem',color:'#555'}}>Online as <b>{username}</b></span>
              <button onClick={handleLogout} style={{marginLeft:'1rem',padding:'0.3rem 0.8rem',fontSize:'0.95rem',borderRadius:'4px',background:'#eee',color:'#007bff',border:'none',cursor:'pointer'}}>Logout</button>
            </div>
            <div style={{marginTop:'0.5rem',fontSize:'0.95rem',color:'#555'}}>
              <span style={{fontWeight:'bold'}}>Online users:</span>
              {onlineUsers.length === 0 ? (
                <span> None</span>
              ) : (
                onlineUsers.map((user, idx) => (
                  <span key={idx} style={{marginLeft:'0.5rem',color:user===username?'#007bff':'#333'}}>
                    {user}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
        {/* Messages */}
        <div style={{flex:'1',overflowY:'auto',marginBottom:'1rem',border:'1px solid #eee',borderRadius:'6px',padding:'1rem',background:'#f7faff'}}>
          {messages.length === 0 ? (
            <div style={{textAlign:'center',color:'#aaa',marginTop:'2rem'}}>No messages yet. Start the conversation!</div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} style={{
                marginBottom:'1rem',
                padding:'0.75rem',
                borderRadius:'6px',
                background: msg.username===username?'#e3f2fd':'#f1f1f1',
                boxShadow:'0 1px 4px rgba(0,0,0,0.04)',
                transition:'background 0.3s'
              }}>
                <div style={{display:'flex',alignItems:'center',gap:'0.5rem'}}>
                  <span style={{fontWeight:'bold',color:msg.username===username?'#007bff':'#333'}}>{msg.username}</span>
                  <span style={{fontSize:'0.8rem',color:'#888'}}>{msg.time} | {msg.date}</span>
                </div>
                <div style={{margin:'0.5rem 0',fontSize:'1.08rem',color:'#222'}}>{msg.text}</div>
              </div>
            ))
          )}
          {typingUser && (
            <div style={{fontStyle:'italic',color:'#007bff',marginTop:'0.5rem'}}>{typingUser} is typing...</div>
          )}
        </div>
        {/* Input */}
        <form onSubmit={sendMessage} style={{display:'flex',gap:'0.7rem',marginTop:'auto'}}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
         <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Type a message..."
            style={{flex:'1',padding:'0.75rem',fontSize:'1.1rem',borderRadius:'6px',border:'1px solid #b3c2d4',background:'#f7faff'}}
            autoFocus
          />
          <button type="submit" style={{padding:'0.75rem 1.2rem',fontSize:'1.1rem',borderRadius:'6px',background:'linear-gradient(90deg,#007bff,#00c6ff)',color:'#fff',border:'none',fontWeight:'bold',letterSpacing:'1px'}}>Send</button>
        </div>
        </form>
      </div>
    </div>
  );
}

export default App
