import React from 'react';
import { Contact, Category } from '../types';
import { Phone, Mail, User, Trash2, Edit2 } from 'lucide-react';

interface ContactCardProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
}

const ContactCard: React.FC<ContactCardProps> = ({ contact, onEdit, onDelete }) => {
  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case Category.WORK: return 'bg-blue-100 text-blue-700 border-blue-200';
      case Category.FAMILY: return 'bg-green-100 text-green-700 border-green-200';
      case Category.FRIEND: return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Top action overlay (visible on hover) */}
      <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
        <button 
          onClick={() => onEdit(contact)} 
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-600 transition-colors"
          title="Edit"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => onDelete(contact.id)} 
          className="p-2 bg-red-50 hover:bg-red-100 rounded-full text-red-500 transition-colors"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex items-start space-x-4">
        {/* Avatar Placeholder */}
        <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-sm ${contact.avatarColor}`}>
          {contact.name.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-lg font-semibold text-slate-800 truncate pr-8">{contact.name}</h3>
          </div>
          <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${getCategoryColor(contact.category)} mb-3`}>
            {contact.category}
          </span>
          
          <div className="space-y-2 mt-1">
            <div className="flex items-center text-sm text-slate-600">
              <Phone size={14} className="mr-2 text-slate-400" />
              <span className="truncate">{contact.phone}</span>
            </div>
            {contact.email && (
              <div className="flex items-center text-sm text-slate-600">
                <Mail size={14} className="mr-2 text-slate-400" />
                <span className="truncate">{contact.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactCard;