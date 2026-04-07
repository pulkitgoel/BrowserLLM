import React, { useEffect } from 'react'
import { useAppStore } from './store/appStore'
import { useTransformersModel } from './hooks/useTransformersModel'
import ModelLoader from './components/ModelLoader'
import ChatInterface from './components/ChatInterface'

function App() {
  const { isModelLoaded, useWebGPU } = useAppStore()
  const { loadModel } = useTransformersModel()

  // Optional: Auto-load model on mount (comment out if you want manual loading)
  // useEffect(() => {
  //   loadModel()
  // }, [loadModel])

  return (
    <div className="w-full h-screen bg-white">
      {!isModelLoaded ? (
        <ModelLoader />
      ) : (
        <ChatInterface />
      )}
    </div>
  )
}

export default App
