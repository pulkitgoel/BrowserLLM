import React, { useEffect, useState } from 'react'
import { useAppStore } from '../store/appStore'
import { useTransformersModel } from '../hooks/useTransformersModel'
import { supportsWebGPU, getDeviceInfo, MODELS } from '../utils/modelConfig'
import DeviceInfo from './DeviceInfo'
import WebGPUWarning from './WebGPUWarning'

export default function ModelLoader() {
  const {
    isModelLoaded,
    isModelLoading,
    modelLoadProgress,
    modelError,
    useWebGPU,
    setUseWebGPU,
    showDeviceInfo,
    setShowDeviceInfo,
    selectedModelKey,
    setSelectedModelKey,
    loadedModels
  } = useAppStore()

  const { loadModel } = useTransformersModel()
  const [hasWebGPU, setHasWebGPU] = useState(false)
  const [deviceInfo, setDeviceInfo] = useState(null)
  const [isChecking, setIsChecking] = useState(true)
  const [hfToken, setHfToken] = useState(() => localStorage.getItem('hf_token') || '')
  const [showTokenHelp, setShowTokenHelp] = useState(false)

  useEffect(() => {
    const checkSupport = async () => {
      const supported = await supportsWebGPU()
      setHasWebGPU(supported)
      const info = await getDeviceInfo()
      setDeviceInfo(info)
      setIsChecking(false)
    }
    checkSupport()
  }, [])

  useEffect(() => {
    if (isChecking) return
    if (!hasWebGPU && useWebGPU) {
      console.warn('WebGPU not available on this device, falling back to CPU')
      setUseWebGPU(false)
    }
  }, [isChecking, hasWebGPU, useWebGPU, setUseWebGPU])

  if (isChecking) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Checking device capabilities...</p>
        </div>
      </div>
    )
  }

  if (isModelLoaded) return null

  const selectedModel = MODELS[selectedModelKey]

  return (
    <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg w-full">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Browser LLM</h1>
          <p className="text-gray-600 text-sm">Running LLMs directly in your browser • No server required</p>
        </div>

        {/* Model Selector */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">Choose Model</p>
          <div className="grid grid-cols-2 gap-3">
            {Object.values(MODELS).map((m) => {
              const isLoaded = !!loadedModels[m.key]
              const isSelected = selectedModelKey === m.key
              return (
                <button
                  key={m.key}
                  onClick={() => setSelectedModelKey(m.key)}
                  disabled={isModelLoading}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-green-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  } disabled:opacity-50`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-bold text-gray-900">{m.name}</span>
                    {isLoaded && <span className="text-xs text-green-600">✅ cached</span>}
                  </div>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium mb-2 ${m.badgeColor}`}>
                    {m.badge}
                  </span>
                  <p className="text-xs text-gray-500">📦 {m.downloadSize}</p>
                  {m.supportsImages && (
                    <p className="text-xs text-purple-600 mt-1">🖼️ Supports image upload</p>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* WebGPU Status */}
        {hasWebGPU ? (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800 font-medium">✅ WebGPU Available — GPU acceleration active</p>
          </div>
        ) : (
          <WebGPUWarning />
        )}

        {/* Device Info */}
        <button
          onClick={() => setShowDeviceInfo(!showDeviceInfo)}
          className="w-full mb-4 p-2 text-xs text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
        >
          📱 {deviceInfo?.browserInfo} • {deviceInfo?.platform}
        </button>
        {showDeviceInfo && deviceInfo && <DeviceInfo info={deviceInfo} />}

        {/* Error Display */}
        {modelError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-medium text-red-800 mb-1">❌ Error</p>
            <p className="text-xs text-red-600 break-words">{modelError}</p>
          </div>
        )}

        {/* Loading Progress */}
        {isModelLoading && (
          <div className="mb-4 space-y-2">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary to-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${modelLoadProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between">
              <p className="text-sm text-gray-600">
                {modelLoadProgress < 30 && 'Downloading model...'}
                {modelLoadProgress >= 30 && modelLoadProgress < 80 && 'Processing...'}
                {modelLoadProgress >= 80 && 'Loading into GPU memory...'}
              </p>
              <span className="text-sm font-semibold text-primary">{modelLoadProgress}%</span>
            </div>
            <p className="text-xs text-gray-500">
              One-time download (~{selectedModel.downloadSize}). Cached for offline use.
            </p>
          </div>
        )}

        {/* HF Token */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <label className="text-sm font-medium text-gray-700">
              🔑 Hugging Face Token <span className="text-red-500">*</span>
            </label>
            <button type="button" onClick={() => setShowTokenHelp(!showTokenHelp)}
              className="text-xs text-blue-600 hover:underline">How to get one?</button>
          </div>
          <input
            type="password"
            value={hfToken}
            onChange={(e) => { setHfToken(e.target.value); localStorage.setItem('hf_token', e.target.value) }}
            placeholder="hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            disabled={isModelLoading}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-50"
          />
          {showTokenHelp && (
            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 space-y-1">
              <p className="font-semibold">Steps:</p>
              <ol className="list-decimal ml-4 space-y-1">
                <li>Create account at <strong>huggingface.co</strong></li>
                <li>Accept Gemma license at the model page on HF</li>
                <li>Create Read token at <strong>huggingface.co/settings/tokens</strong></li>
                <li>Paste above and click Load</li>
              </ol>
              <p className="text-blue-600">Token stored locally in your browser only.</p>
            </div>
          )}
        </div>

        {/* Load Button */}
        <button
          onClick={() => loadModel(hfToken || null, selectedModelKey)}
          disabled={isModelLoading || !hfToken.trim()}
          className="w-full btn-primary font-semibold py-3 text-base"
        >
          {isModelLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
              Loading {selectedModel.name}...
            </span>
          ) : (
            `🚀 Load ${selectedModel.name}`
          )}
        </button>
        {!hfToken.trim() && (
          <p className="text-xs text-center text-red-500 mt-2">HF token required</p>
        )}

        {/* Tips */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs font-semibold text-blue-900 mb-1">💡 Tips:</p>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>✓ Gemma 3 1B: ~500 MB, text chat, fast</li>
            <li>✓ Gemma 3n E2B: ~2 GB, text + image understanding</li>
            <li>✓ Both cached after first load — works offline</li>
            <li>✓ Switch models anytime without re-downloading</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
