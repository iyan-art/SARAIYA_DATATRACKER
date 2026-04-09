// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NewRequest from './pages/NewRequest'
import QRScanner from './components/QRScanner'
import Logo from './components/Logo'
import api from './services/api'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Verify token
      api.get('/documents/').then(() => {
        setIsAuthenticated(true)
      }).catch(() => {
        localStorage.removeItem('token')
      }).finally(() => {
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
  }

  if (loading) return <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">Loading...</div>

  return (
      <div className="min-h-screen bg-neutral-50">
        {isAuthenticated && (
          <nav className="bg-white/80 backdrop-blur-md shadow-xl border-b border-neutral-200 sticky top-0 z-50 p-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <Logo />
              <div className="hidden md:flex space-x-8">
                <Link to="/dashboard" className="text-lg font-semibold text-neutral-900 hover:text-primary-600 transition-colors">Dashboard</Link>
                <Link to="/new-request" className="text-lg font-semibold text-neutral-900 hover:text-primary-600 transition-colors">New Request</Link>
                <Link to="/scan" className="text-lg font-semibold text-neutral-900 hover:text-secondary-600 transition-colors">Scan QR</Link>
              </div>
              <button onClick={handleLogout} className="bg-danger-500 hover:bg-danger-600 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 focus:ring-4 focus:ring-danger-500/50">
                Logout
              </button>
            </div>
          </nav>
        )}
        <main className="pb-8">
          <Routes>
            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
            <Route path="/login" element={!isAuthenticated ? <Login setAuth={setIsAuthenticated} /> : <Navigate to="/dashboard" />} />
            <Route path="/register" element={!isAuthenticated ? <Register setAuth={setIsAuthenticated} /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/new-request" element={isAuthenticated ? <NewRequest /> : <Navigate to="/login" />} />
            <Route path="/scan" element={isAuthenticated ? <QRScanner /> : <Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
  )
}

export default App

