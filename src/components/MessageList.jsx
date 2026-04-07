import React from 'react'

export default function MessageList({ messages, currentModel }) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
        <div className="text-center text-gray-400 max-w-md">
          <div className="text-6xl mb-4">💬</div>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">Start a conversation</h2>
          <p className="text-sm">
            Ask me anything! <strong>{currentModel?.name || 'The model'}</strong> is running directly in your browser.
          </p>
          {currentModel?.supportsImages && (
            <p className="text-sm mt-2 text-purple-600">🖼️ You can also upload an image and ask about it.</p>
          )}
          <div className="mt-4 space-y-2 text-xs text-gray-500">
            <p>✨ Try asking:</p>
            <ul className="space-y-1">
              <li>"What is quantum computing?"</li>
              <li>"Explain machine learning"</li>
              <li>"Write me a poem about AI"</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 animate-in fade-in ${
            message.role === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          {/* Bot/Error Avatar */}
          {message.role !== 'user' && (
            <div className={`flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-sm ${
              message.role === 'error'
                ? 'bg-red-100 text-red-600'
                : 'bg-primary bg-opacity-10 text-primary'
            }`}>
              {message.role === 'error' ? '⚠️' : '🤖'}
            </div>
          )}

          {/* Message Bubble */}
          <div
            className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-3 rounded-lg ${
              message.role === 'user'
                ? 'bg-primary text-white rounded-br-none'
                : message.role === 'error'
                ? 'bg-red-100 text-red-900 border border-red-200'
                : 'bg-gray-100 text-gray-900'
            }`}
          >
            {/* Image thumbnail (user messages only) */}
            {message.imageUrl && (
              <img
                src={message.imageUrl}
                alt="Uploaded"
                className="max-w-full max-h-48 rounded-lg mb-2 object-contain border border-white border-opacity-30"
              />
            )}

            {message.content && (
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                {message.content}
              </p>
            )}

            <span className={`text-xs mt-2 block ${
              message.role === 'user'
                ? 'text-blue-100'
                : message.role === 'error'
                ? 'text-red-700'
                : 'text-gray-500'
            }`}>
              {message.timestamp}
            </span>
          </div>

          {/* User Avatar */}
          {message.role === 'user' && (
            <div className="flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center bg-blue-500 text-white text-sm">
              👤
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
