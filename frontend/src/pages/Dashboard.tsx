import React, { useState, useEffect } from 'react';
import api from '../api';
import { Activity, CheckCircle, Search, AlertCircle, Info, Stethoscope, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard: React.FC = () => {
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<number[]>([]);
  const [prediction, setPrediction] = useState<{ 
    predictions: Record<string, { disease: string; confidence: number }>;
    primary: { disease: string; confidence: number };
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSymptoms();
  }, []);

  const fetchSymptoms = async () => {
    try {
      const response = await api.get('/symptoms');
      setSymptoms(response.data.symptoms);
      setSelectedSymptoms(new Array(response.data.symptoms.length).fill(0));
    } catch (err) {
      setError('Failed to load symptoms.');
    }
  };

  const toggleSymptom = (index: number) => {
    const newSelected = [...selectedSymptoms];
    newSelected[index] = newSelected[index] === 0 ? 1 : 0;
    setSelectedSymptoms(newSelected);
  };

  const handlePredict = async () => {
    if (selectedSymptoms.filter(s => s === 1).length === 0) {
      setError('Please select at least one symptom.');
      return;
    }
    
    setLoading(true);
    setError('');
    setPrediction(null);
    try {
      const response = await api.post('/predict', { symptoms: selectedSymptoms });
      setPrediction(response.data);
    } catch (err) {
      setError('Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredSymptoms = symptoms.map((s, i) => ({ name: s, index: i }))
    .filter(s => s.name.toLowerCase().replace(/_/g, ' ').includes(searchTerm.toLowerCase()));

  const selectedCount = selectedSymptoms.filter(s => s === 1).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Symptom Selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Stethoscope className="mr-2 text-medical" /> Select Your Symptoms
                </h2>
                <p className="text-sm text-gray-500 mt-1">Select all symptoms you are currently experiencing</p>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search symptoms..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-medical focus:border-medical w-full md:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="p-6">
              {error && (
                <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-lg flex items-center text-sm">
                  <AlertCircle className="h-5 w-5 mr-2" /> {error}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {filteredSymptoms.map((s) => (
                  <div
                    key={s.index}
                    onClick={() => toggleSymptom(s.index)}
                    className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${
                       selectedSymptoms[s.index] === 1
                        ? 'bg-indigo-50 border-medical text-medical ring-1 ring-medical/20'
                        : 'bg-white border-gray-100 hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded flex items-center justify-center mr-3 ${
                      selectedSymptoms[s.index] === 1 ? 'bg-medical' : 'border border-gray-300 bg-white'
                    }`}>
                      {selectedSymptoms[s.index] === 1 && <CheckCircle className="text-white h-4 w-4" />}
                    </div>
                    <span className="text-sm font-medium capitalize">{s.name.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-gray-100 flex justify-between items-center">
              <span className="text-sm text-gray-600 font-medium">
                {selectedCount} symptom{selectedCount !== 1 ? 's' : ''} selected
              </span>
              <button
                onClick={handlePredict}
                disabled={loading}
                className="px-8 py-3 bg-medical hover:bg-medical-dark text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all transform active:scale-95 disabled:opacity-50 flex items-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  <>
                    Predict Disease <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Prediction Results */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {prediction ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="z-10"
                >
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center p-3 bg-green-100 rounded-full mb-3">
                      <Activity className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="text-gray-500 font-medium uppercase tracking-wider text-[10px]">Primary Prediction</h3>
                    <h2 className="text-2xl font-black text-gray-900 mt-1 capitalize">{prediction.primary.disease}</h2>
                    <p className="text-xs text-gray-500 mt-1">Confidence: {(prediction.primary.confidence * 100).toFixed(1)}%</p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Classifier Comparison</h4>
                    <div className="space-y-2">
                      {Object.entries(prediction.predictions).map(([model, data]) => (
                        <div key={model} className="bg-slate-50 p-3 rounded-xl border border-gray-100 transition-hover hover:border-indigo-100">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] font-bold text-indigo-600 uppercase">{model}</span>
                            <span className="text-[10px] font-bold text-gray-400">{(data.confidence * 100).toFixed(0)}%</span>
                          </div>
                          <div className="text-sm font-bold text-gray-800 capitalize">{data.disease}</div>
                          <div className="mt-1.5 w-full bg-gray-200 rounded-full h-1">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${data.confidence * 100}%` }}
                              className="bg-medical h-1 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-6 p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-[10px] text-blue-700 flex items-start">
                      <Info className="h-3 w-3 mr-2 flex-shrink-0 mt-0.5" />
                      <span>This AI analysis compares multiple models. Always consult a doctor for diagnosis.</span>
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 text-gray-400"
                >
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">Ready for Prediction</p>
                  <p className="text-sm mb-6">Select symptoms and click "Predict Disease" to compare models.</p>
                  
                  {selectedCount > 0 && (
                    <motion.button
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.05 }}
                      onClick={handlePredict}
                      disabled={loading}
                      className="px-6 py-2 bg-medical text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-200"
                    >
                      {loading ? 'Analyzing...' : 'Predict Now'}
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Background decoration */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-50 rounded-full blur-3xl opacity-50"></div>
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-purple-50 rounded-full blur-3xl opacity-50"></div>
          </div>

          <div className="bg-gradient-to-br from-medical to-medical-dark rounded-2xl shadow-lg p-6 text-white overflow-hidden relative">
            <h3 className="font-bold text-lg mb-2">Need immediate help?</h3>
            <p className="text-sm opacity-90 mb-4">Chat with our rule-based AI assistant for quick health tips and guidance.</p>
            <button 
              onClick={() => (window.location.href = '/chatbot')}
              className="px-4 py-2 bg-white text-medical rounded-lg font-bold text-sm hover:bg-slate-50 transition-colors"
            >
              Start Chatting
            </button>
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <Activity size={100} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
