import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, BookUser, Wand2, Loader2, RefreshCcw } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Contact, NewContactData, Category, ParsedContactResult } from './types';
import ContactCard from './components/ContactCard';
import Modal from './components/Modal';
import SmartAddForm from './components/SmartAddForm';
import { generateDummyContacts } from './services/geminiService';

// Utility for random vibrant colors
const getRandomColorClass = () => {
  const colors = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 
    'bg-pink-500', 'bg-rose-500', 'bg-orange-500',
    'bg-amber-500', 'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const App: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('contacts');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    localStorage.setItem('contacts', JSON.stringify(contacts));
  }, [contacts]);

  // Filter contacts based on search and category
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      const matchesSearch = 
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.phone.includes(searchQuery) ||
        contact.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'All' || contact.category === activeCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [contacts, searchQuery, activeCategory]);

  const handleAddContact = (data: NewContactData) => {
    const newContact: Contact = {
      id: uuidv4(),
      ...data,
      avatarColor: getRandomColorClass()
    };
    setContacts(prev => [newContact, ...prev]);
    setIsModalOpen(false);
  };

  const handleUpdateContact = (data: NewContactData) => {
    if (!editingContact) return;
    setContacts(prev => prev.map(c => 
      c.id === editingContact.id ? { ...c, ...data } : c
    ));
    setEditingContact(null);
    setIsModalOpen(false);
  };

  const handleDeleteContact = (id: string) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      setContacts(prev => prev.filter(c => c.id !== id));
    }
  };

  const openAddModal = () => {
    setEditingContact(null);
    setIsModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setIsModalOpen(true);
  };

  const handleGenerateAIContacts = async () => {
    setIsGenerating(true);
    try {
      const generated: ParsedContactResult[] = await generateDummyContacts(3);
      const newContacts: Contact[] = generated.map(g => {
        // Map string to enum safely
        let cat = Category.OTHER;
        if (Object.values(Category).includes(g.category as Category)) {
           cat = g.category as Category;
        } else if (g.category.toLowerCase().includes('work')) cat = Category.WORK;
        else if (g.category.toLowerCase().includes('family')) cat = Category.FAMILY;
        else if (g.category.toLowerCase().includes('friend')) cat = Category.FRIEND;

        return {
          id: uuidv4(),
          name: g.name,
          phone: g.phone,
          email: g.email,
          category: cat,
          avatarColor: getRandomColorClass()
        };
      });
      setContacts(prev => [...newContacts, ...prev]);
    } catch (e) {
      console.error(e);
      alert("Failed to generate contacts. Check API Key.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between py-4 gap-4">
            
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <BookUser size={24} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">Smart Phonebook</h1>
            </div>

            <div className="flex items-center gap-3 flex-1 max-w-xl w-full">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={handleGenerateAIContacts}
                disabled={isGenerating}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-blue-600 transition-colors"
                title="Generate fake contacts with AI"
              >
                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                <span>AI Gen</span>
              </button>

              <button 
                onClick={openAddModal}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition-all transform active:scale-95"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">New Contact</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-1 py-2 overflow-x-auto no-scrollbar mask-gradient">
            {['All', ...Object.values(Category)].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as Category | 'All')}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat 
                    ? 'bg-slate-800 text-white shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {contacts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
              <BookUser className="text-slate-300" size={32} />
            </div>
            <h3 className="text-lg font-medium text-slate-900">No contacts found</h3>
            <p className="mt-1 text-slate-500 max-w-xs mx-auto mb-6">
              Get started by creating a new contact or generating some with AI.
            </p>
            <div className="flex justify-center gap-3">
               <button 
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <Plus size={16} />
                Create Manually
              </button>
              <button 
                onClick={handleGenerateAIContacts}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              >
                 {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                Generate with AI
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
               <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                 {activeCategory === 'All' ? 'All Contacts' : activeCategory} 
                 <span className="ml-2 bg-slate-200 text-slate-600 py-0.5 px-2 rounded-full text-xs">
                   {filteredContacts.length}
                 </span>
               </h2>
               {filteredContacts.length === 0 && searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                    <RefreshCcw size={12}/> Clear Search
                  </button>
               )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredContacts.map(contact => (
                <ContactCard 
                  key={contact.id} 
                  contact={contact} 
                  onEdit={openEditModal}
                  onDelete={handleDeleteContact}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingContact ? "Edit Contact" : "Add New Contact"}
      >
        <SmartAddForm 
          initialData={editingContact}
          onSubmit={editingContact ? handleUpdateContact : handleAddContact}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default App;