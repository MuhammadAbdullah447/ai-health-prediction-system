import React, { useState, useEffect } from 'react';
import api from '../api';
import { Pill, Info, AlertCircle, ShoppingBag, ExternalLink } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const Medicine: React.FC = () => {
  const [disease, setDisease] = useState('');
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const d = params.get('disease');
    if (d) {
      setDisease(d);
      fetchMedicines(d);
    }
  }, [location.search]);

  const fetchMedicines = async (query: string) => {
    if (!query) return;
    setLoading(true);
    try {
      const response = await api.get(`/medicine?disease=${query}`);
      setMedicines(response.data);
      setSearched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedicines(disease);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Pill className="mr-3 text-medical" /> Medicine Suggestions
          </h1>
          <p className="text-gray-500 mt-1">Get drug information and indications using OpenFDA API</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search by disease..."
            className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-medical focus:border-medical flex-1 md:w-64"
            value={disease}
            onChange={(e) => setDisease(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-medical text-white rounded-xl font-bold hover:bg-medical-dark transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="mb-8 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start">
        <AlertCircle className="h-5 w-5 text-amber-600 mr-3 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm text-amber-800 font-bold">Important Medical Disclaimer</p>
          <p className="text-xs text-amber-700">These suggestions are pulled from the FDA database for educational purposes. Never take any medication without consulting a certified healthcare professional. Self-medication can be dangerous.</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-5/6"></div>
            </div>
          ))}
        </div>
      ) : searched && medicines.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
          <Pill className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">No suggestions found</h3>
          <p className="text-gray-500">We couldn't find specific medication data for this disease in the FDA records.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {medicines.map((med, index) => (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all relative overflow-hidden"
            >
              <div className="flex flex-col md:flex-row gap-8">
                <div className="md:w-1/4">
                  <span className="text-xs font-bold text-medical uppercase tracking-widest">Brand Name</span>
                  <h3 className="text-2xl font-black text-gray-900 mt-1">{med.name}</h3>
                  <div className="mt-6">
                    <button className="w-full flex items-center justify-center px-4 py-2 bg-indigo-50 text-medical rounded-lg font-bold text-sm hover:bg-indigo-100 transition-colors">
                      <ShoppingBag className="h-4 w-4 mr-2" /> Pharmacy Price
                    </button>
                  </div>
                </div>
                <div className="md:w-3/4 border-l border-gray-100 md:pl-8">
                  <div className="flex items-center text-sm font-bold text-gray-600 mb-2">
                    <Info className="h-4 w-4 mr-2 text-blue-500" />
                    Indications & Usage
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                    {med.indications}
                  </p>
                  <div className="mt-6 pt-6 border-t border-gray-50 flex justify-end">
                    <button className="text-sm font-bold text-gray-400 hover:text-medical transition-colors flex items-center">
                      Full FDA Report <ExternalLink className="ml-1 h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Pill size={80} />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Medicine;
