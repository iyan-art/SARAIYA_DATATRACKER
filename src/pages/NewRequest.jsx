import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const NewRequest = () => {
  const [formData, setFormData] = useState({
    document_type: '',
    office: '',
    expected_return_date: ''
  });
  const [types, setTypes] = useState([]);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTypes();
    fetchOffices();
  }, []);

  const fetchTypes = async () => {
    try {
      const res = await api.get('/documents/documenttype/');  // Assume list or adjust
      setTypes(res.data);
    } catch (err) {
      console.error('No types, create via admin');
      setTypes([{id: 1, name: 'HR Memo'}]);
    }
  };

  const fetchOffices = async () => {
    try {
      const res = await api.get('/accounts/offices/');
      setOffices(res.data);
    } catch (err) {
      setOffices([{id: 1, name: 'Main Office'}]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        document_type: parseInt(formData.document_type),
        office: parseInt(formData.office),
        expected_return_date: formData.expected_return_date,
      };
      const res = await api.post('/documents/', data);
      alert(`Document created! QR: ${res.data.qr_text}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error creating request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-50 to-primary-50 flex items-center justify-center py-12 px-4">
      <div className="card max-w-lg w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-600 to-primary-600 bg-clip-text text-transparent mb-4">New Document Request</h1>
          <p className="text-xl text-neutral-600">Create a new document request and generate QR code</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-lg font-semibold mb-3 text-neutral-900">Document Type</label>
            <select
              value={formData.document_type}
              onChange={(e) => setFormData({...formData, document_type: e.target.value})}
              className="form-input text-lg py-5"
              required
            >
              <option value="">Select document type</option>
              {types.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-lg font-semibold mb-3 text-neutral-900">Office</label>
            <select
              value={formData.office}
              onChange={(e) => setFormData({...formData, office: e.target.value})}
              className="form-input text-lg py-5"
              required
            >
              <option value="">Select office</option>
              {offices.map(office => (
                <option key={office.id} value={office.id}>{office.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Expected Return Date</label>
            <input
              type="date"
              value={formData.expected_return_date}
              onChange={(e) => setFormData({...formData, expected_return_date: e.target.value})}
              className="form-input text-lg py-5"
              required
            />
          </div>
          {error && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800">{error}</div>}
          <button 
            type="submit"
            disabled={loading}
            className="w-full btn-primary text-xl py-6 shadow-2xl"
          >
            {loading ? 'Creating...' : 'Create Request & Generate QR'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewRequest;

