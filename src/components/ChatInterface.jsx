import React, { useEffect, useRef } from 'react'
import { useAppStore } from '../store/appStore'
import { useTransformersModel } from '../hooks/useTransformersModel'
import { MODELS } from '../utils/modelConfig'
import MessageList from './MessageList'
import InputBox from './InputBox'

export default function ChatInterface() {
  const {
    messages,
    isGenerating,
    generationError,
    addMessage,
    setIsGenerating,
    setGenerationError,
    clearChat,
    selectedModelKey,
    setIsModelLoaded
  } = useAppStore()

  const { generate } = useTransformersModel()
  const messagesEndRef = useRef(null)
  const currentModel = MODELS[selectedModelKey]

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (userMessage, imageFile) => {
    const imageUrl = imageFile ? URL.createObjectURL(imageFile) : null
    addMessage({
      id: Date.now(),
      role: 'user',
      content: userMessage,
      imageFile: imageFile || null,
      imageUrl,
      timestamp: new Date().toLocaleTimeString()
    })

    try {
      setIsGenerating(true)
      setGenerationError(null)
      const response = await generate(userMessage, imageFile || null, selectedModelKey)
      addMessage({
        id: Date.now() + 1,
        role: 'assistant',
        content: response,
        timestamp: new Date().toLocaleTimeString()
      })
    } catch (error) {
      console.error('Generation error:', error)
      setGenerationError(error.message || 'Failed to generate response')
      addMessage({
        id: Date.now() + 1,
        role: 'error',
        content: `Error: ${error.message}`,
        timestamp: new Date().toLocaleTimeString()
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-blue-600 text-white p-4 shadow-md">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{currentModel.name}</h1>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${currentModel.badgeColor}`}>
                {currentModel.badge}
              </span>
            </div>
            <p className="text-sm text-blue-100">Running directly in your browser</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsModelLoaded(false)}
              className="px-3 py-1 text-sm bg-white bg-opacity-20 hover:bg-opacity-30 rounded transition-all"
              title="Switch model"
            >
              🔄 Switch
            </button>
            <button
              onClick={clearChat}
              className="px-3 py-1 text-sm bg-white bg-opacity-20 hover:bg-opacity-30 rounded transition-all"
              title="Clear chat history"
            >
              🗑️ Clear
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <MessageList messages={messages} currentModel={currentModel} />

      {/* Generation Error */}
      {generationError && (
        <div className="bg-red-50 border-t border-red-200 p-3">
          <p className="text-sm text-red-800">
            <span className="font-semibold">❌ Error:</span> {generationError}
          </p>
        </div>
      )}

      {/* Input */}
      <InputBox
        onSendMessage={handleSendMessage}
        disabled={isGenerating}
        supportsImages={currentModel.supportsImages}
      />

      <div ref={messagesEndRef} />
    </div>
  )
}
