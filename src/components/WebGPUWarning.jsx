import React from 'react'

export default function WebGPUWarning() {
  return (
    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <p className="text-sm font-semibold text-yellow-800 mb-2">⚠️ WebGPU Not Available</p>
      <p className="text-xs text-yellow-700 mb-3">
        Your browser will use CPU for inference (much slower: 30-60 sec/response)
      </p>
      <p className="text-xs text-yellow-600">
        <strong>For better performance:</strong> Use Chrome 113+ or Edge 113+ on compatible hardware.
      </p>
    </div>
  )
}
