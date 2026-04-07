import { create } from 'zustand'
import { DEFAULT_MODEL_KEY } from '../utils/modelConfig'

export const useAppStore = create((set) => ({
  // Model state
  model: null,            // active pipeline/model instance
  loadedModels: {},       // cache: { modelKey: instance }
  selectedModelKey: DEFAULT_MODEL_KEY,
  isModelLoaded: false,
  isModelLoading: false,
  modelLoadProgress: 0,
  modelError: null,

  // Chat state
  messages: [],
  inputValue: '',
  isGenerating: false,
  generationError: null,

  // UI state
  useWebGPU: true,
  showDeviceInfo: false,

  // Actions
  setModel: (model) => set({ model }),
  setLoadedModel: (key, instance) => set((state) => ({
    loadedModels: { ...state.loadedModels, [key]: instance }
  })),
  setSelectedModelKey: (key) => set({ selectedModelKey: key }),
  setIsModelLoaded: (loaded) => set({ isModelLoaded: loaded }),
  setIsModelLoading: (loading) => set({ isModelLoading: loading }),
  setModelLoadProgress: (progress) => set({ modelLoadProgress: progress }),
  setModelError: (error) => set({ modelError: error }),

  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),

  setInputValue: (value) => set({ inputValue: value }),
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  setGenerationError: (error) => set({ generationError: error }),

  setUseWebGPU: (use) => set({ useWebGPU: use }),
  setShowDeviceInfo: (show) => set({ showDeviceInfo: show }),

  clearChat: () => set({ messages: [], inputValue: '' }),

  reset: () => set({
    model: null,
    isModelLoaded: false,
    isModelLoading: false,
    messages: [],
    inputValue: '',
    isGenerating: false,
    modelError: null,
    generationError: null
  })
}))
