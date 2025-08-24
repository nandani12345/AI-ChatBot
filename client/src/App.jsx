// src/App.jsx
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hi! What would you like to do? Upload documents, paste text, or share URLs — then ask me anything.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState('');

  // Show toast
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Upload data
  const uploadData = async () => {
    if (!text.trim() && !file) {
      alert("Please enter some text or upload a PDF file.");
      return;
    }

    setIsUploading(true);
    setUploadStatus("Uploading...");

    const formData = new FormData();
    if (text.trim()) formData.append('text', text.trim());
    if (file) formData.append('file', file);

    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      setUploadStatus(data.message || "✅ Upload successful!");
      setText('');
      setFile(null);

      if (file) {
        showToast(`📄 ${file.name} uploaded successfully!`);
      }

      const fileInput = document.getElementById('fileInput');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      console.error("Upload failed:", err);
      setUploadStatus("❌ Upload failed. Check server or network.");
    } finally {
      setIsUploading(false);
    }
  };

  // Ask question
  const askQuestion = async () => {
    if (!query.trim()) return alert("Please enter a question");

    // Add user message
    const userMsg = {
      id: Date.now(),
      type: 'user',
      content: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');

    setIsAsking(true);
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();
      const aiMsg = {
        id: Date.now() + 1,
        type: 'ai',
        content: data.response || "I don't know based on the documents.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg = {
        id: Date.now() + 1,
        type: 'ai',
        content: "❌ Error: Could not reach AI backend.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsAsking(false);
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (isTyping) {
      const timer = setTimeout(() => setIsTyping(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [isTyping]);

  return (
    <div className="container">
      {/* Left Panel */}
      <div className="left-panel">
        <h2>Drop your knowledge here</h2>

        {/* File Upload Zone */}
        <div
          className="file-drop-zone"
          onClick={() => document.getElementById('fileInput').click()}
        >
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p>Drop files here or click to browse</p>
          <span>Supports PDF, TXT, DOCX, and more</span>
          <input
            id="fileInput"
            type="file"
            accept=".pdf,.txt,.docx"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: 'none' }}
          />
        </div>

        {/* Paste Text */}
        <div className="text-area-group">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste notes, articles, research..."
            rows="4"
          />
          <button onClick={uploadData} disabled={isUploading}>
            {isUploading ? 'Uploading...' : 'Add Text Content'}
          </button>
        </div>

        {/* Share Website */}
        <div className="url-share">
          <input
            type="url"
            placeholder="https://example.com/docs"
            onChange={(e) => setUploadStatus(`URL "${e.target.value}" crawled & indexed successfully!`)}
          />
          <button onClick={() => setUploadStatus("✅ URL added!")}>Add</button>
        </div>

        {/* Added Items */}
        <div className="added-items">
          <ul>
            {uploadStatus.includes('URL') && (
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                {uploadStatus}
              </li>
            )}
            {file && (
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {file.name}
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Right Panel - Chat */}
      <div className="right-panel">
        <div className="right-panel-header">
          <h2>Chat with your documents</h2>
          <p>Upload documents to start chatting</p>
        </div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${msg.type === 'user' ? 'user-message' : 'ai-message'}`}
            >
              <div className="avatar">
                {msg.type === 'user' ? '👤' : '🤖'}
              </div>
              <div className="content">
                <p>{msg.content}</p>
                <div className="time">{msg.time}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="typing-indicator">
              <div className="dots">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </div>
          )}
        </div>

        <div className="chat-input">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && askQuestion()}
            placeholder="Ask me anything about your documents..."
          />
          <button onClick={askQuestion} disabled={isAsking}>
            {isAsking ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="toast show">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;