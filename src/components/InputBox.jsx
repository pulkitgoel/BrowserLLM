import React, { useState, useRef, useEffect } from 'react'
import { useAppStore } from '../store/appStore'

export default function InputBox({ onSendMessage, disabled, supportsImages }) {
  const { inputValue, setInputValue } = useAppStore()
  const [isFocused, setIsFocused] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)

  // Auto-expand textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }, [inputValue])

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    // Revoke previous preview URL to avoid memory leaks
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if ((!trimmed && !imageFile) || disabled) return
    onSendMessage(trimmed, imageFile)
    setInputValue('')
    removeImage()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`border-t border-gray-200 p-4 bg-white transition-all ${isFocused ? 'shadow-lg' : ''}`}
    >
      {/* Image Preview */}
      {imagePreview && (
        <div className="mb-3 relative inline-block">
          <img
            src={imagePreview}
            alt="Selected"
            className="h-20 w-auto rounded-lg border border-gray-200 object-cover"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute -top-2 -right-2 h-5 w-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600 leading-none"
            title="Remove image"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex gap-3 items-end">
        {/* Image Upload Button (only for multimodal models) */}
        {supportsImages && (
          <label
            className={`flex-shrink-0 h-10 w-10 rounded-lg border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors ${
              imageFile
                ? 'border-purple-400 bg-purple-50 text-purple-600'
                : 'border-gray-300 bg-gray-50 text-gray-400 hover:border-purple-300 hover:text-purple-400'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Upload image"
          >
            🖼️
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
              disabled={disabled}
            />
          </label>
        )}

        {/* Textarea */}
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            placeholder={supportsImages ? 'Type a message or upload an image... (Shift+Enter for new line)' : 'Type your message... (Shift+Enter for new line)'}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed resize-none max-h-[120px]"
            rows="1"
          />
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={disabled || (!inputValue.trim() && !imageFile)}
          className="flex-shrink-0 h-10 w-10 bg-primary hover:bg-opacity-90 disabled:bg-gray-300 text-white rounded-lg flex items-center justify-center transition-all shadow-md hover:shadow-lg disabled:shadow-none"
          title="Send message (Enter)"
        >
          {disabled ? (
            <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          ) : (
            <span className="text-lg">➤</span>
          )}
        </button>
      </div>

      {/* Help Text */}
      <p className="text-xs text-gray-400 mt-2">
        Press <kbd className="bg-gray-100 px-2 py-1 rounded text-gray-600">Enter</kbd> to send,
        <kbd className="bg-gray-100 px-2 py-1 rounded text-gray-600 ml-1">Shift + Enter</kbd> for new line
        {supportsImages && <span className="ml-2 text-purple-500">• 🖼️ Image upload enabled</span>}
      </p>
    </form>
  )
}
