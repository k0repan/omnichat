import React from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const TicketList = ({ 
  tickets, 
  selectedTicket, 
  onSelectTicket, 
  activeTab, 
  onTabChange,
  loading 
}) => {
  const getMessengerIcon = (messenger) => {
    switch(messenger?.toLowerCase()) {
      case 'telegram': return '📱';
      case 'whatsapp': return '💬';
      case 'vk': return '🔵';
      case 'viber': return '💜';
      default: return '💬';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProblemTypeColor = (type) => {
    const colors = {
      'technical': 'bg-red-50 text-red-700',
      'billing': 'bg-blue-50 text-blue-700',
      'general': 'bg-gray-50 text-gray-700',
      'urgent': 'bg-orange-50 text-orange-700',
      'question': 'bg-purple-50 text-purple-700'
    };
    return colors[type] || 'bg-gray-50 text-gray-700';
  };

  return (
    <div className="w-full md:w-1/3 lg:w-1/4 border-r bg-white flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Tickets</h2>
        
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => onTabChange('active')}
            className={`flex-1 py-2 px-3 text-sm rounded-lg transition-colors ${
              activeTab === 'active' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => onTabChange('pending')}
            className={`flex-1 py-2 px-3 text-sm rounded-lg transition-colors ${
              activeTab === 'pending' 
                ? 'bg-yellow-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => onTabChange('closed')}
            className={`flex-1 py-2 px-3 text-sm rounded-lg transition-colors ${
              activeTab === 'closed' 
                ? 'bg-gray-500 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Closed
          </button>
        </div>

        <div className="text-xs text-gray-500 mb-2">
          Total: {tickets.filter(t => t.status === activeTab).length} tickets
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-sm text-gray-500">Loading tickets...</p>
          </div>
        ) : tickets.filter(ticket => ticket.status === activeTab).length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500">No {activeTab} tickets</p>
          </div>
        ) : (
          <div className="divide-y">
            {tickets
              .filter(ticket => ticket.status === activeTab)
              .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
              .map(ticket => (
                <div
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket)}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-all duration-150 ${
                    selectedTicket?.id === ticket.id 
                      ? 'bg-blue-50 border-l-4 border-blue-500' 
                      : 'border-l-4 border-transparent'
                  } ${ticket.unread_count > 0 ? 'bg-yellow-50' : ''}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{getMessengerIcon(ticket.messenger)}</span>
                      <div>
                        <div className="font-semibold text-gray-800 text-sm">
                          {ticket.user?.full_name || 'Unknown User'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {ticket.user?.phone || 'No phone'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-gray-500 mb-1">
                        {format(new Date(ticket.updated_at), 'HH:mm', { locale: ru })}
                      </span>
                      {ticket.unread_count > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {ticket.unread_count}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-2">
                    <div className="text-sm text-gray-700 line-clamp-2">
                      {ticket.last_message || ticket.problem_type}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                    
                    <span className={`px-2 py-1 text-xs rounded-full ${getProblemTypeColor(ticket.problem_type)}`}>
                      {ticket.problem_type}
                    </span>
                    
                    <span className="text-xs text-gray-500 ml-auto">
                      ID: {ticket.id}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-gray-400">
                    Created: {format(new Date(ticket.created_at), 'dd.MM.yyyy', { locale: ru })}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-600">
            <span className="font-medium">{tickets.filter(t => t.status === 'active').length}</span> active
          </div>
          <div className="text-gray-600">
            <span className="font-medium">{tickets.filter(t => t.unread_count > 0).length}</span> unread
          </div>
          <div className="text-gray-600">
            <span className="font-medium">{tickets.length}</span> total
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketList;