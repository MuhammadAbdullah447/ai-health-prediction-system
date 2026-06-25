import React, { useState } from 'react';
import api from '../api';
import { MapPin, Navigation, ExternalLink, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const Hospitals: React.FC = () => {
  const [location, setLocation] = useState('');
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) return;
    
    setLoading(true);
    try {
      const response = await api.get(`/hospitals?location=${location}`);
      setHospitals(response.data);
      setSearched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gradient-to-r from-medical to-medical-dark p-12 rounded-3xl text-white mb-12 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-black mb-4">Find Nearby Hospitals</h1>
          <p className="text-lg opacity-90 mb-8">Search for medical facilities in your city or area using OpenStreetMap data.</p>
          <form onSubmit={handleSearch} className="flex gap-2 p-2 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
            <div className="relative flex-1">
              <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-white/70" />
              <input
                type="text"
                placeholder="Enter city or area name..."
                className="w-full bg-transparent border-none text-white placeholder-white/60 pl-12 pr-4 py-3 focus:ring-0 text-lg"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-medical px-8 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search Now'}
            </button>
          </form>
        </div>
        <Activity className="absolute -right-10 -bottom-10 h-64 w-64 text-white/10" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-100 rounded w-5/6"></div>
            </div>
          ))}
        </div>
      ) : searched && hospitals.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
          <MapPin className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">No hospitals found</h3>
          <p className="text-gray-500">Try searching for a broader location or city name.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hospitals.map((hospital, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group"
            >
              <div className="p-3 bg-medical/10 rounded-xl inline-block mb-6 group-hover:bg-medical group-hover:text-white transition-colors">
                <Navigation className="h-6 w-6 text-medical group-hover:text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight">{hospital.name}</h3>
              <p className="text-gray-500 text-sm mb-6 flex items-start">
                <MapPin className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                {hospital.address}
              </p>
              <div className="flex gap-4 pt-4 border-t border-gray-50">
                <button 
                  onClick={() => window.open(`https://www.google.com/maps/search/${hospital.name} ${hospital.address}`, '_blank')}
                  className="flex-1 flex items-center justify-center py-2 bg-slate-50 text-gray-700 rounded-lg text-sm font-bold hover:bg-slate-100 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 mr-2" /> Directions
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Hospitals;
