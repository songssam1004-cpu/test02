import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, Save } from 'lucide-react';
import { parseContactFromText } from '../services/geminiService';
import { Contact, NewContactData, Category, ParsedContactResult } from '../types';

interface SmartAddFormProps {
  initialData?: Contact | null;
  onSubmit: (data: NewContactData) => void;
  onCancel: () => void;
}

const SmartAddForm: React.FC<SmartAddFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [unstructuredText, setUnstructuredText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [formData, setFormData] = useState<NewContactData>({
    name: '',
    phone: '',
    email: '',
    category: Category.OTHER
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        phone: initialData.phone,
        email: initialData.email,
        category: initialData.category
      });
    }
  }, [initialData]);

  const handleSmartParse = async () => {
    if (!unstructuredText.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const result: ParsedContactResult = await parseContactFromText(unstructuredText);
      
      // Map string category to Enum if possible
      let mappedCategory = Category.OTHER;
      const catUpper = result.category.toUpperCase();
      if (catUpper.includes('WORK')) mappedCategory = Category.WORK;
      else if (catUpper.includes('FAMILY')) mappedCategory = Category.FAMILY;
      else if (catUpper.includes('FRIEND')) mappedCategory = Category.FRIEND;

      setFormData({
        name: result.name || '',
        phone: result.phone || '',
        email: result.email || '',
        category: mappedCategory
      });
    } catch (error) {
      alert("Failed to analyze text. Please try again or enter manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="space-y-6">
      {/* AI Section - Only show if adding new (not editing) */}
      {!initialData && (
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
          <div className="flex items-center gap-2 mb-2 text-indigo-800 font-medium">
            <Sparkles size={18} />
            <h3>AI Smart Fill</h3>
          </div>
          <p className="text-sm text-indigo-600 mb-3">
            Paste any text (e.g., email signature, message) to auto-fill details.
          </p>
          <div className="relative">
            <textarea
              value={unstructuredText}
              onChange={(e) => setUnstructuredText(e.target.value)}
              placeholder="e.g., John Doe 010-1234-5678 john@work.com"
              className="w-full p-3 pr-12 rounded-lg border-indigo-200 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-sm resize-none"
              rows={3}
            />
            <button
              onClick={handleSmartParse}
              disabled={isAnalyzing || !unstructuredText.trim()}
              className="absolute bottom-2 right-2 p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Analyze with Gemini"
            >
              {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            </button>
          </div>
        </div>
      )}

      {/* Manual Entry Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Contact Name"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="010-0000-0000"
              />
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
               <select
                 name="category"
                 value={formData.category}
                 onChange={handleChange}
                 className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
               >
                 {Object.values(Category).map((cat) => (
                   <option key={cat} value={cat}>{cat}</option>
                 ))}
               </select>
            </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="john@example.com"
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium shadow-sm hover:shadow-md transition-all transform active:scale-95"
          >
            <Save size={18} />
            Save Contact
          </button>
        </div>
      </form>
    </div>
  );
};

export default SmartAddForm;