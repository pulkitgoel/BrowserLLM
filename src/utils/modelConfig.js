/**
 * All supported models
 */
export const MODELS = {
  'gemma-3-1b': {
    key: 'gemma-3-1b',
    id: 'onnx-community/gemma-3-1b-it-ONNX',
    name: 'Gemma 3 1B',
    badge: 'Text only',
    badgeColor: 'bg-blue-100 text-blue-800',
    supportsImages: false,
    downloadSize: '~500 MB',
    dtype: 'q4',
    type: 'pipeline',
    defaultMaxNewTokens: 512,
    systemPrompt: 'You are a helpful, respectful and honest assistant.'
  },
  'gemma-3n-e2b': {
    key: 'gemma-3n-e2b',
    id: 'onnx-community/gemma-3n-E2B-it-ONNX',
    name: 'Gemma 3n E2B',
    badge: 'Text + Image',
    badgeColor: 'bg-purple-100 text-purple-800',
    supportsImages: true,
    downloadSize: '~3.5 GB',
    dtype: {
      vision_encoder: 'fp32',       // ~1.2 GB, no smaller variant exists in repo
      audio_encoder: 'q4',          // ~451 MB, was fp32 (~2.7 GB)
      embed_tokens: 'q4',           // ~1.63 GB
      decoder_model_merged: 'q4f16' // ~1.44 GB, faster on WebGPU than q4
    },
    type: 'auto',
    defaultMaxNewTokens: 512,
    systemPrompt: 'You are a helpful, respectful and honest assistant.'
  }
}

export const DEFAULT_MODEL_KEY = 'gemma-3-1b'

// Backward compat
export const MODEL_CONFIG = MODELS[DEFAULT_MODEL_KEY]


/**
 * Check if browser supports WebGPU
 */
export async function supportsWebGPU() {
  try {
    if (!navigator.gpu) {
      console.warn('WebGPU: navigator.gpu not available (browser may not support it or flag not enabled)')
      return false
    }
    const adapter = await navigator.gpu.requestAdapter()
    if (!adapter) {
      console.warn('WebGPU: requestAdapter() returned null (no compatible GPU found)')
      return false
    }
    console.log('✅ WebGPU adapter found:', adapter)
    return true
  } catch (error) {
    console.warn('WebGPU check failed:', error)
    return false
  }
}

/**
 * Get device information
 */
export async function getDeviceInfo() {
  const hasWebGPU = await supportsWebGPU()
  const deviceMemory = navigator.deviceMemory || 'unknown'
  
  return {
    webGPUSupported: hasWebGPU,
    deviceMemory: `${deviceMemory} GB`,
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    browserInfo: getBrowserInfo()
  }
}

/**
 * Parse browser info
 */
function getBrowserInfo() {
  const ua = navigator.userAgent
  
  if (ua.includes('Chrome')) return 'Chrome'
  if (ua.includes('Edge')) return 'Edge'
  if (ua.includes('Firefox')) return 'Firefox'
  if (ua.includes('Safari')) return 'Safari'
  
  return 'Unknown'
}

/**
 * Format timestamp for display
 */
export function formatTimestamp() {
  const now = new Date()
  return now.toLocaleTimeString()
}

/**
 * Truncate text for display
 */
export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

/**
 * Convert tokens to approximate words
 */
export function tokensToWords(tokens) {
  // Rough estimate: 1 token ≈ 0.75 words
  return Math.round(tokens * 0.75)
}

/**
 * Get inference device string for display
 */
export function getDeviceDisplayName(useWebGPU) {
  return useWebGPU ? 'GPU (WebGPU)' : 'CPU'
}
