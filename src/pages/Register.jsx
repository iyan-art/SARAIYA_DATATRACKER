import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'

const Register = ({ setAuth }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    role: 'staff',
    office: ''
  })
  const [offices, setOffices] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    // Fetch offices list - assume /api/accounts/offices/ endpoint exists
    api.get('/accounts/offices/')
      .then(res => setOffices(res.data))
      .catch(() => {
        // Fallback static offices
        setOffices([{id: 1, name: 'Main Office'}])
      })
  }, [])

  const validateForm = () => {
    const newErrors = {}
    if (!formData.username.trim()) newErrors.username = 'Username is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email'
    if (!formData.password) newErrors.password = 'Password is required'
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
    if (formData.password !== formData.password_confirm) newErrors.password_confirm = 'Passwords do not match'
    if (!formData.office) newErrors.office = 'Please select an office'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setLoading(true)
    setError('')
    try {
      const response = await api.post('/accounts/register/', formData)
      localStorage.setItem('token', response.data.access)
      setMessage('Registration successful! Redirecting...')
      setTimeout(() => {
        setAuth(true)
        navigate('/dashboard')
      }, 2000)
    } catch (err) {
      const errData = err.response?.data
      if (errData.username) setErrors({ ...errors, username: errData.username[0] })
      else if (errData.non_field_errors) setError(errData.non_field_errors[0])
      else setError('Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const updateFormData = (field, value) => {
    setFormData({ ...formData, [field]: value })
    // Clear field error
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-neutral-50 to-primary-50 flex items-center justify-center py-12 px-4">
      <div className="card max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Join Document Tracker</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => updateFormData('username', e.target.value)}
              className={`form-input ${
                errors.username ? 'border-red-300 ring-1 ring-red-200' : 'border-neutral-200'
              }`}
              placeholder="Choose a username"
              disabled={loading}
            />
            {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData('email', e.target.value)}
              className={`form-input ${
                errors.email ? 'border-red-300 ring-1 ring-red-200' : 'border-neutral-200'
              }`}
              placeholder="your@email.com"
              disabled={loading}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={formData.role}
              onChange={(e) => updateFormData('role', e.target.value)}
              className="form-input"
              disabled={loading}
            >
              <option value="staff">Staff</option>
              <option value="office">Office Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Office</label>
            <select
              value={formData.office}
              onChange={(e) => updateFormData('office', e.target.value)}
              className={`w-full p-4 border rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 transition duration-200 shadow-sm ${
                errors.office ? 'border-red-300 ring-1 ring-red-200' : 'border-gray-300'
              }`}
              disabled={loading || offices.length === 0}
            >
              <option value="">Select office</option>
              {offices.map(office => (
                <option key={office.id} value={office.id}>{office.name}</option>
              ))}
            </select>
            {errors.office && <p className="mt-1 text-sm text-red-600">{errors.office}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => updateFormData('password', e.target.value)}
              className={`form-input ${
                errors.password ? 'border-red-300 ring-1 ring-red-200' : 'border-neutral-200'
              }`}
              placeholder="At least 8 characters"
              disabled={loading}
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <input
              type="password"
              value={formData.password_confirm}
              onChange={(e) => updateFormData('password_confirm', e.target.value)}
              className={`form-input ${
                errors.password_confirm ? 'border-red-300 ring-1 ring-red-200' : 'border-neutral-200'
              }`}
              placeholder="Repeat password"
              disabled={loading}
            />
            {errors.password_confirm && <p className="mt-1 text-sm text-red-600">{errors.password_confirm}</p>}
          </div>
{error && (
            <div className="p-6 bg-red-50 border-2 border-red-200 rounded-3xl text-center">
              <p className="text-lg font-semibold text-red-800">{error}</p>
            </div>
          )}
          {message && (
            <div className="p-6 bg-green-50 border-2 border-green-200 rounded-3xl text-center">
              <div className="flex items-center justify-center space-x-3">
                <svg className="w-8 h-8 text-green-500 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-lg font-semibold text-green-800">{message}</p>
              </div>
            </div>
          )}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-600 text-white py-4 px-6 rounded-xl hover:bg-green-700 focus:ring-4 focus:ring-green-500 font-semibold text-lg transition duration-200 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Creating Account...</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-green-600 hover:text-green-500">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register

