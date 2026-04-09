import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import QRScanner from '../components/QRScanner';

const Dashboard = () => {
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({ active: 0, pending: 0, overdue: 0 });
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [docsRes, officesRes] = await Promise.all([
        api.get('/documents/'),
        api.get('/accounts/offices/')
      ]);
      setDocuments(docsRes.data);
      
      // Calc stats
      const active = docsRes.data.filter(d => d.status === 'released' || d.status === 'requested').length;
      const pending = docsRes.data.filter(d => d.status === 'received').length;
      const overdue = docsRes.data.filter(d => new Date(d.expected_return_date) < new Date()).length;
      setStats({ active, pending, overdue });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    const colors = {
      requested: 'bg-yellow-100 text-yellow-800',
      released: 'bg-orange-100 text-orange-800',
      received: 'bg-green-100 text-green-800',
      returned: 'bg-blue-100 text-blue-800',
      completed: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="card max-w-7xl mx-auto p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-4">
        <div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-neutral-900 to-neutral-700 bg-clip-text text-transparent mb-2">Dashboard</h1>
          <p className="text-xl text-neutral-600">Manage your documents and track status</p>
        </div>
        <Link to="/new-request" className="btn-primary px-8 py-4 text-lg">
          + New Document Request
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white card p-10 relative overflow-hidden">
          <div className="absolute top-4 right-4 opacity-75">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-6">Active Documents</h3>
          <p className="text-6xl font-bold">{stats.active}</p>
        </div>
        <div className="bg-gradient-to-br from-accent-500 to-accent-600 text-white card p-10 relative overflow-hidden">
          <div className="absolute top-4 right-4 opacity-75">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-6">Pending Scans</h3>
          <p className="text-6xl font-bold">{stats.pending}</p>
        </div>
        <div className="bg-gradient-to-br from-danger-500 to-danger-600 text-white card p-10 relative overflow-hidden">
          <div className="absolute top-4 right-4 opacity-75">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-6">Overdue</h3>
          <p className="text-6xl font-bold">{stats.overdue}</p>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-3xl font-bold text-neutral-900">Recent Documents</h3>
          <Link to="/scan" className="btn-secondary px-8 py-3 text-lg">
            Scan QR
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Office</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expected</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">QR</th>
              </tr>
            </thead>
            <tbody>
              {documents.slice(0, 10).map(doc => (
                <tr key={doc.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">{doc.document_type.name}</td>
                  <td className="px-6 py-4">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColor(doc.status)}`}>
                      {doc.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">{doc.office.name}</td>
                  <td className="px-6 py-4">{new Date(doc.expected_return_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{doc.qr_text}</span>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    No documents. Create a new request!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

