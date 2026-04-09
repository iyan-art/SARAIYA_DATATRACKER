import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import QrReader from 'react-qr-reader';
import api from '../services/api';

const QRScanner = () => {
  const [result, setResult] = useState('');
  const [action, setAction] = useState('receive'); // release/receive/return
  const [officeId, setOfficeId] = useState('');
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [scanDisabled, setScanDisabled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOffices();
  }, []);

  const fetchOffices = async () => {
    try {
      const res = await api.get('/accounts/offices/');
      setOffices(res.data);
    } catch {
      setOffices([{id: 1, name: 'Main Office'}]);
    }
  };

  const handleScan = (scanData) => {
    if (scanData && !scanDisabled) {
      setResult(scanData);
      setScanDisabled(true);
      setMessage('QR scanned! Processing...');
      processScan(scanData);
    }
  };

  const handleError = (err) => {
    console.error(err);
  };

  const processScan = async (qrData) => {
    setLoading(true);
    try {
      const data = {
        qr_data: qrData,
        action,
        office_id: parseInt(officeId),
      };
      const res = await api.post('/documents/scan/', data);
      setMessage(`Success! ${res.data.movement.action.toUpperCase()} logged for ${res.data.document.document_type.name}`);
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err) {
      setMessage(`Error: ${err.response?.data?.error || 'Scan failed'}`);
      setScanDisabled(false);
    } finally {
      setLoading(false);
    }
  };

  const handleActionChange = (newAction) => {
    setAction(newAction);
    setResult('');
    setScanDisabled(false);
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-purple-50 to-secondary-50 flex flex-col items-center justify-center py-12 px-4">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 via-purple-600 to-secondary-600 bg-clip-text text-transparent mb-6">QR Scanner</h1>
        <p className="text-2xl text-neutral-600 max-w-lg mx-auto leading-relaxed">Scan document QR code to <span className="font-bold text-secondary-600">{action.toUpperCase()}</span></p>
      </div>

      <div className="card max-w-3xl w-full p-12 relative">
        {/* Action Pills */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          {['release', 'receive', 'return'].map(a => (
            <button
              key={a}
              onClick={() => handleActionChange(a)}
              className={`group p-6 rounded-3xl font-bold transition-all duration-300 shadow-xl ${
                action === a
                  ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white scale-105 shadow-2xl ring-4 ring-primary-200/50'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:shadow-2xl hover:scale-105 hover:ring-4 ring-neutral-200/50'
              }`}
            >
              <span className="text-2xl mb-2 block">{a.charAt(0).toUpperCase() + a.slice(1)}</span>
              <span className={`inline-block w-4 h-4 rounded-full ${action === a ? 'bg-white/30' : 'bg-neutral-400/50'} animate-pulse`}></span>
            </button>
          ))}
        </div>

        {/* Office Select */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Current Office</label>
          <select
            value={officeId}
            onChange={(e) => setOfficeId(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-4 focus:ring-indigo-500"
            disabled={loading}
          >
            <option value="">Select office</option>
            {offices.map(o => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>

        {/* QR Reader */}
        <div className="mb-6">
          <QrReader
            delay={300}
            onError={handleError}
            onScan={handleScan}
            style={{ width: '100%', maxHeight: '400px' }}
            facingMode="environment"
            disabled={loading || !officeId}
          />
        </div>

        {result && (
          <div className="bg-gray-100 p-4 rounded-xl mb-6 font-mono text-center">
            Scanned ID: <span className="font-bold text-lg">{result}</span>
          </div>
        )}

        {message && (
          <div className={`p-6 rounded-2xl text-center font-semibold text-lg ${
            message.includes('Success') ? 'bg-green-100 text-green-800 border-2 border-green-200' : 'bg-red-100 text-red-800 border-2 border-red-200'
          }`}>
            {message}
          </div>
        )}

        <div className="flex space-x-4">
          <button 
            onClick={() => {setScanDisabled(false); setResult(''); setMessage('');}}
            className="flex-1 bg-gray-500 text-white py-3 px-6 rounded-xl hover:bg-gray-600 font-semibold"
            disabled={loading}
          >
            Clear
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 font-semibold"
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;

