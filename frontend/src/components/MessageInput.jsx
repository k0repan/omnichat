import React, { useState, useRef, useEffect } from 'react';

const MessageInput = ({ onSendMessage, isDisabled = false, placeholder = "Type your message..." }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || isDisabled) return;

    const trimmedMessage = message.trim();
    onSendMessage(trimmedMessage);
    setMessage('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  const handleAttachment = () => {
    // TODO: Implement file attachment
    console.log('Attachment clicked');
  };

  const handleQuickResponse = (quickText) => {
    setMessage(quickText);
  };

  const quickResponses = [
    "Hello! How can I help you?",
    "Please provide more details.",
    "Thank you for your patience.",
    "Let me check that for you.",
    "I understand your concern."
  ];

  return (
    <div className="w-full">
      {/* Quick Responses */}
      {!isTyping && message.length === 0 && (
        <div className="mb-3">
          <div className="text-xs text-gray-500 mb-2">Quick responses:</div>
          <div className="flex flex-wrap gap-2">
            {quickResponses.map((response, index) => (
              <button
                key={index}
                onClick={() => handleQuickResponse(response)}
                disabled={isDisabled}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {response}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isDisabled}
            rows="1"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-24 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed resize-none max-h-40 overflow-y-auto"
            style={{ minHeight: '44px' }}
          />
          
          <div className="absolute right-2 bottom-2 flex items-center space-x-2">
            <button
              type="button"
              onClick={handleAttachment}
              disabled={isDisabled}
              className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Attach file"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            
            <div className="text-xs text-gray-400">
              {message.length}/2000
            </div>
          </div>
        </div>

        <div className="flex flex-col space-y-2">
          <button
            type="submit"
            disabled={!message.trim() || isDisabled}
            className="px-6 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            title="Send message"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <span className="ml-2">Send</span>
          </button>
          
          <button
            type="button"
            onClick={() => setMessage('')}
            disabled={!message.trim() || isDisabled}
            className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear
          </button>
        </div>
      </form>

      {/* Typing Indicator */}
      {isTyping && (
        <div className="mt-2 text-xs text-gray-500 flex items-center">
          <div className="flex space-x-1 mr-2">
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse"></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
          Typing...
        </div>
      )}

      {/* Keyboard Shortcuts Hint */}
      <div className="mt-3 text-xs text-gray-400 flex justify-between">
        <div>
          <kbd className="px-2 py-1 bg-gray-100 rounded">Enter</kbd> to send • 
          <kbd className="px-2 py-1 bg-gray-100 rounded mx-1">Shift + Enter</kbd> for new line
        </div>
        <div>
          {isDisabled ? (
            <span className="text-amber-600">✗ Messaging disabled</span>
          ) : (
            <span className="text-green-600">✓ Ready to send</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageInput;