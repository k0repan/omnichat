import React, { useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import MessageInput from './MessageInput';

const ChatWindow = ({ 
  selectedTicket, 
  messages, 
  onSendMessage, 
  onUpdateTicketStatus,
  onLoadMoreMessages,
  hasMoreMessages,
  isLoadingMessages 
}) => {
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleScroll = () => {
      if (messagesContainerRef.current.scrollTop === 0 && hasMoreMessages && !isLoadingMessages) {
        onLoadMoreMessages();
      }
    };

    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [hasMoreMessages, isLoadingMessages, onLoadMoreMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getMessengerIcon = (messenger) => {
    switch(messenger?.toLowerCase()) {
      case 'telegram': return '📱 Telegram';
      case 'whatsapp': return '💬 WhatsApp';
      case 'vk': return '🔵 VKontakte';
      default: return '💬 Chat';
    }
  };

  const getMessageAlignment = (isOperator) => {
    return isOperator ? 'justify-end' : 'justify-start';
  };

  const getMessageBubbleStyle = (isOperator) => {
    return isOperator
      ? 'bg-blue-500 text-white rounded-br-none'
      : 'bg-white border border-gray-200 rounded-bl-none';
  };

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    
    if (date.toDateString() === today.toDateString()) {
      return format(date, 'HH:mm', { locale: ru });
    } else {
      return format(date, 'dd.MM HH:mm', { locale: ru });
    }
  };

  if (!selectedTicket) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 p-8">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No Ticket Selected</h3>
          <p className="text-gray-500 mb-6">
            Select a ticket from the list to view the conversation and start chatting
          </p>
          <div className="text-sm text-gray-400">
            <p>← Choose a conversation from the left panel</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* Chat Header */}
      <div className="border-b px-6 py-4 bg-white shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">
                {getMessengerIcon(selectedTicket.messenger).split(' ')[0]}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {selectedTicket.user?.full_name || 'Unknown User'}
                </h2>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>Phone: {selectedTicket.user?.phone || 'N/A'}</span>
                  <span>•</span>
                  <span>{getMessengerIcon(selectedTicket.messenger)}</span>
                  <span>•</span>
                  <span className="font-medium">{selectedTicket.problem_type}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-500">
              Ticket ID: <span className="font-mono font-semibold">#{selectedTicket.id}</span>
            </div>
            
            <div className="flex space-x-2">
              {selectedTicket.status === 'active' ? (
                <>
                  <button
                    onClick={() => onUpdateTicketStatus(selectedTicket.id, 'pending')}
                    className="px-4 py-2 bg-yellow-500 text-white text-sm rounded-lg hover:bg-yellow-600 transition-colors"
                  >
                    Mark Pending
                  </button>
                  <button
                    onClick={() => onUpdateTicketStatus(selectedTicket.id, 'closed')}
                    className="px-4 py-2 bg-gray-500 text-white text-sm rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Close Ticket
                  </button>
                </>
              ) : selectedTicket.status === 'pending' ? (
                <>
                  <button
                    onClick={() => onUpdateTicketStatus(selectedTicket.id, 'active')}
                    className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Resume
                  </button>
                  <button
                    onClick={() => onUpdateTicketStatus(selectedTicket.id, 'closed')}
                    className="px-4 py-2 bg-gray-500 text-white text-sm rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Close
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onUpdateTicketStatus(selectedTicket.id, 'active')}
                  className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Reopen Ticket
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <div className="text-gray-500">
            Created: {format(new Date(selectedTicket.created_at), 'dd.MM.yyyy HH:mm', { locale: ru })}
            {selectedTicket.updated_at !== selectedTicket.created_at && (
              <span className="ml-3">
                Updated: {format(new Date(selectedTicket.updated_at), 'dd.MM.yyyy HH:mm', { locale: ru })}
              </span>
            )}
          </div>
          
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            selectedTicket.status === 'active' 
              ? 'bg-green-100 text-green-800'
              : selectedTicket.status === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            Status: {selectedTicket.status}
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-6 bg-gray-50"
      >
        {isLoadingMessages && hasMoreMessages && (
          <div className="text-center py-4">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <p className="text-sm text-gray-500 mt-2">Loading older messages...</p>
          </div>
        )}

        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">💭</div>
              <h4 className="text-lg font-semibold text-gray-700 mb-2">No messages yet</h4>
              <p className="text-gray-500">Start the conversation by sending your first message</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const showDate = index === 0 || 
                new Date(message.created_at).toDateString() !== 
                new Date(messages[index - 1].created_at).toDateString();

              return (
                <React.Fragment key={message.id}>
                  {showDate && (
                    <div className="flex justify-center my-6">
                      <div className="px-4 py-1 bg-gray-200 text-gray-600 text-sm rounded-full">
                        {format(new Date(message.created_at), 'dd MMMM yyyy', { locale: ru })}
                      </div>
                    </div>
                  )}
                  
                  <div className={getMessageAlignment(message.is_operator)}>
                    <div className="max-w-[70%]">
                      <div className={`rounded-xl p-4 shadow-sm ${getMessageBubbleStyle(message.is_operator)}`}>
                        <div className="text-sm whitespace-pre-wrap break-words">
                          {message.text}
                        </div>
                        <div className={`text-xs mt-2 flex justify-end ${
                          message.is_operator ? 'text-blue-200' : 'text-gray-500'
                        }`}>
                          {formatMessageTime(message.created_at)}
                          {message.is_operator && (
                            <span className="ml-2">
                              {message.delivered ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {message.attachments && message.attachments.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {message.attachments.map((attachment, idx) => (
                            <div key={idx} className="border rounded-lg p-2 bg-gray-50">
                              <span className="text-xs">📎 {attachment.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="border-t bg-white p-4">
        <MessageInput 
          onSendMessage={onSendMessage}
          isDisabled={selectedTicket.status !== 'active'}
          placeholder={
            selectedTicket.status !== 'active'
              ? `Ticket is ${selectedTicket.status}. Reopen to send messages.`
              : `Type your message to ${selectedTicket.user?.full_name || 'customer'}...`
          }
        />
        
        {selectedTicket.status !== 'active' && (
          <div className="mt-2 text-xs text-amber-600 flex items-center">
            <span className="mr-1">⚠️</span>
            This ticket is currently {selectedTicket.status}. You cannot send messages.
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;