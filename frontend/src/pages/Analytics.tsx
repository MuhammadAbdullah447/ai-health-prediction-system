import React, { useState, useEffect } from 'react';
import api from '../api';
import { BarChart2, Download, TrendingUp, Award, CheckCircle, Activity } from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { jsPDF } from 'jspdf';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics: React.FC = () => {
  const [results, setResults] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [generatingPDF, setGeneratingPDF] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [resultsRes, historyRes] = await Promise.all([
        api.get('/analytics/models'),
        api.get('/history')
      ]);
      setResults(resultsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      setGeneratingPDF(true);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // 1. Professional Header
      pdf.setFontSize(24);
      pdf.setTextColor(63, 66, 241); // Indigo
      pdf.text('AI Health Prediction System', 20, 25);
      
      pdf.setFontSize(18);
      pdf.setTextColor(31, 41, 55); // Gray-900
      pdf.text('Official Health Analysis Report', 20, 35);
      
      pdf.setFontSize(10);
      pdf.setTextColor(107, 114, 128); // Gray-400
      pdf.text(`Report ID: ${new Date().getTime()}`, 20, 42);
      pdf.text(`Patient: ${localStorage.getItem('username') || 'Authenticated User'}`, 20, 47);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 52);
      
      // 2. AI Model Performance Section
      pdf.setFontSize(16);
      pdf.setTextColor(63, 66, 241);
      pdf.text('1. AI Classifier Performance', 20, 65);
      
      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      let yPos = 75;
      
      // Table Header for Models
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(243, 244, 246);
      pdf.rect(20, yPos - 5, pageWidth - 40, 8, 'F');
      pdf.text('Model Name', 25, yPos);
      pdf.text('Accuracy', 80, yPos);
      pdf.text('Precision', 120, yPos);
      pdf.text('F1-Score', 160, yPos);
      
      pdf.setFont('helvetica', 'normal');
      yPos += 10;
      Object.entries(results).forEach(([name, metrics]: [string, any]) => {
        pdf.text(name, 25, yPos);
        pdf.text((metrics.accuracy * 100).toFixed(1) + '%', 80, yPos);
        pdf.text((metrics.precision * 100).toFixed(1) + '%', 120, yPos);
        pdf.text((metrics.f1_score * 100).toFixed(1) + '%', 160, yPos);
        yPos += 8;
      });
      
      // 3. Patient History Section
      yPos += 10;
      pdf.setFontSize(16);
      pdf.setTextColor(63, 66, 241);
      pdf.text('2. Patient Prediction History', 20, yPos);
      yPos += 10;
      
      // History Table Header
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(243, 244, 246);
      pdf.rect(20, yPos - 5, pageWidth - 40, 8, 'F');
      pdf.text('Date', 25, yPos);
      pdf.text('Diagnosis', 55, yPos);
      pdf.text('Confidence', 105, yPos);
      pdf.text('Symptoms', 135, yPos);
      
      pdf.setFont('helvetica', 'normal');
      yPos += 10;
      history.forEach((item) => {
        if (yPos > 270) {
          pdf.addPage();
          yPos = 25;
        }
        
        const date = new Date(item.timestamp).toLocaleDateString();
        const disease = item.predicted_disease.toUpperCase();
        const conf = (item.confidence * 100).toFixed(1) + '%';
        const syms = item.symptoms.slice(0, 3).join(', ');
        
        pdf.text(date, 25, yPos);
        pdf.setFont('helvetica', 'bold');
        pdf.text(disease, 55, yPos);
        pdf.setFont('helvetica', 'normal');
        pdf.text(conf, 105, yPos);
        pdf.text(syms, 135, yPos, { maxWidth: 50 });
        
        yPos += 12;
        pdf.setDrawColor(229, 231, 235);
        pdf.line(20, yPos - 6, pageWidth - 20, yPos - 6);
      });
      
      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(156, 163, 175);
      pdf.text('Disclaimer: This is an AI-generated analysis. Please consult a professional medical doctor for diagnosis.', pageWidth / 2, 285, { align: 'center' });

      pdf.save(`Medical_Report_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('PDF Error:', error);
      alert('Final attempt failed. Please ensure your browser allows downloads.');
    } finally {
      setGeneratingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-medical"></div>
      </div>
    );
  }

  const modelNames = Object.keys(results || {});

  if (!results || modelNames.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-200" />
        <h2 className="text-2xl font-bold text-gray-900">No Analytics Data Yet</h2>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          Start making some disease predictions on the dashboard to see performance analytics for our AI models.
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-8 px-6 py-3 bg-medical text-white rounded-xl font-bold shadow-lg"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }
  
  const getDisplayName = (name: string) => {
    if (name === 'Logistic Regression') return 'Log. Reg.';
    if (name === 'Random Forest') return 'R. Forest';
    if (name === 'Decision Tree') return 'D. Tree';
    return name;
  };

  const getChartConfig = (metricKey: string, label: string, color: string) => ({
    labels: modelNames.map(getDisplayName),
    datasets: [
      {
        label: label,
        data: modelNames.map(name => results[name][metricKey]),
        backgroundColor: color,
        borderRadius: 4,
      }
    ],
  });

  const chartOptions = { 
    responsive: true, 
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${(context.raw * 100).toFixed(1)}%`
        }
      }
    },
    scales: {
      y: { 
        beginAtZero: true, 
        max: 1, 
        ticks: { 
          font: { size: 10 },
          callback: (value: any) => (value * 100) + '%' 
        } 
      },
      x: {
        ticks: {
          font: { size: 9 },
          maxRotation: 0,
          minRotation: 0
        }
      }
    }
  };

  const bestModel = modelNames.reduce((prev, curr) => 
    results[curr].accuracy > results[prev].accuracy ? curr : prev
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="report-container">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <TrendingUp className="mr-3 text-medical" /> Performance Analytics
          </h1>
          <p className="text-gray-500 mt-1">Detailed evaluation metrics across all machine learning models</p>
        </div>
        <button 
          onClick={downloadPDF}
          disabled={generatingPDF}
          className="flex items-center px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
        >
          {generatingPDF ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating PDF...
            </>
          ) : (
            <>
              <Download className="mr-2 h-5 w-5" /> Download Report
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Accuracy Chart */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
              <h3 className="text-sm font-bold mb-4 flex items-center text-gray-400 uppercase tracking-widest">
                <Award className="mr-2 h-4 w-4 text-indigo-500" /> Accuracy
              </h3>
              <div className="h-[200px]">
                <Bar data={getChartConfig('accuracy', 'Accuracy', '#6366f1')} options={chartOptions} />
              </div>
            </div>

            {/* Precision Chart */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
              <h3 className="text-sm font-bold mb-4 flex items-center text-gray-400 uppercase tracking-widest">
                <TrendingUp className="mr-2 h-4 w-4 text-emerald-500" /> Precision
              </h3>
              <div className="h-[200px]">
                <Bar data={getChartConfig('precision', 'Precision', '#10b981')} options={chartOptions} />
              </div>
            </div>

            {/* Recall Chart */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
              <h3 className="text-sm font-bold mb-4 flex items-center text-gray-400 uppercase tracking-widest">
                <Activity className="mr-2 h-4 w-4 text-orange-500" /> Recall
              </h3>
              <div className="h-[200px]">
                <Bar data={getChartConfig('recall', 'Recall', '#f59e0b')} options={chartOptions} />
              </div>
            </div>

            {/* F1-Score Chart */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-[300px]">
              <h3 className="text-sm font-bold mb-4 flex items-center text-gray-400 uppercase tracking-widest">
                <BarChart2 className="mr-2 h-4 w-4 text-purple-500" /> F1-Score
              </h3>
              <div className="h-[200px]">
                <Bar data={getChartConfig('f1_score', 'F1-Score', '#a855f7')} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl text-white shadow-lg">
            <Award className="h-10 w-10 mb-4 opacity-50" />
            <h3 className="text-sm font-bold uppercase tracking-widest opacity-80">Best Overall</h3>
            <p className="text-2xl font-black mt-1">{bestModel}</p>
            <div className="mt-6 flex items-center gap-2">
              <span className="text-4xl font-black">{(results[bestModel].accuracy * 100).toFixed(1)}%</span>
              <span className="text-xs opacity-80 leading-tight">Max<br/>Accuracy</span>
            </div>
            <div className="mt-8 flex items-center text-sm font-bold bg-white/10 p-3 rounded-xl border border-white/10">
              <CheckCircle className="h-4 w-4 mr-2" /> Performance Verified
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Dataset Info</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400">Unique Features</p>
                <p className="text-xl font-bold">132 Symptoms</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Classifier Count</p>
                <p className="text-xl font-bold">{modelNames.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-50 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-gray-900 flex items-center">
            <CheckCircle className="mr-2 h-5 w-5 text-medical" /> Detailed Metrics Table
          </h3>
          <span className="text-xs text-gray-400 font-medium tracking-widest uppercase">AI Data</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-widest font-black">
                <th className="px-8 py-4">Model Name</th>
                <th className="px-8 py-4 text-center">Accuracy</th>
                <th className="px-8 py-4 text-center">Precision</th>
                <th className="px-8 py-4 text-center">Recall</th>
                <th className="px-8 py-4 text-center">F1 Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {modelNames.map((name) => (
                <tr key={name} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 font-bold text-gray-900">{name}</td>
                  <td className="px-8 py-5 text-center font-medium">{(results[name].accuracy * 100).toFixed(2)}%</td>
                  <td className="px-8 py-5 text-center font-medium">{(results[name].precision * 100).toFixed(2)}%</td>
                  <td className="px-8 py-5 text-center font-medium">{(results[name].recall * 100).toFixed(2)}%</td>
                  <td className="px-8 py-5 text-center font-medium">{(results[name].f1_score * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 
        This section is hidden from the UI but included in the 'report-container' 
        so html2canvas can capture it for the PDF.
      */}
      <div id="hidden-pdf-content" className="mt-12 opacity-0 pointer-events-none absolute -left-[9999px]">
        <div className="bg-white p-10 rounded-3xl border border-gray-200">
          <h2 className="text-2xl font-bold mb-6 text-indigo-900 border-b pb-4">
            Official Patient Health Records
          </h2>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-black">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Diagnosis</th>
                <th className="px-6 py-4">Confidence</th>
                <th className="px-6 py-4">Symptoms Analysis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-6 py-4 text-sm">{new Date(item.timestamp).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm font-bold capitalize">{item.predicted_disease}</td>
                  <td className="px-6 py-4 text-sm">{(item.confidence * 100).toFixed(1)}%</td>
                  <td className="px-6 py-4 text-xs text-slate-500 capitalize">
                    {item.symptoms.join(', ').replace(/_/g, ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-10 pt-6 border-t border-slate-100 text-[10px] text-slate-400">
            Generated by AI Health Prediction System. Confidential medical record.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
