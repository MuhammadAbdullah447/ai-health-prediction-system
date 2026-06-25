import React, { useState, useEffect } from 'react';
import api from '../api';
import { History as HistoryIcon, Calendar, Activity, ChevronRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const History: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/history');
      setHistory(response.data);
    } catch (err) {
      setError('Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center mb-8">
        <div className="p-3 bg-medical/10 rounded-xl mr-4">
          <HistoryIcon className="h-6 w-6 text-medical" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prediction History</h1>
          <p className="text-gray-500">View and track your previous health assessments</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white p-20 rounded-2xl border border-gray-100 text-center shadow-sm">
          <Activity className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No history yet</h3>
          <p className="text-gray-500 max-w-md mx-auto">Complete your first symptom assessment to start tracking your health predictions here.</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="mt-8 px-6 py-2 bg-medical text-white rounded-lg font-bold hover:bg-medical-dark transition-colors"
          >
            Start Assessment
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {history.map((record, index) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              key={record._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
            >
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                    <Calendar className="h-4 w-4 mr-2" />
                    {formatDate(record.timestamp)}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 capitalize flex items-center">
                    {record.predicted_disease}
                    <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {(record.confidence * 100).toFixed(1)}% Confidence
                    </span>
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {record.symptoms.map((symptom: string) => (
                      <span key={symptom} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium capitalize">
                        {symptom.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => window.location.href = `/medicine?disease=${record.predicted_disease}`}
                    className="px-4 py-2 text-sm font-bold text-medical bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors flex items-center justify-center"
                  >
                    View Medicines <ChevronRight className="ml-1 h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => window.location.href = `/hospitals`}
                    className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
                  >
                    Find Hospitals <ChevronRight className="ml-1 h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
