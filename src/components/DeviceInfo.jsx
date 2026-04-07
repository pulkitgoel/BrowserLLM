import React from 'react'

export default function DeviceInfo({ info }) {
  return (
    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 text-xs space-y-2">
      <div className="flex justify-between">
        <span className="text-gray-600">Browser:</span>
        <span className="font-medium text-gray-900">{info.browserInfo}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Platform:</span>
        <span className="font-medium text-gray-900">{info.platform}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Device Memory:</span>
        <span className="font-medium text-gray-900">{info.deviceMemory}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">WebGPU:</span>
        <span className={`font-medium ${info.webGPUSupported ? 'text-green-600' : 'text-red-600'}`}>
          {info.webGPUSupported ? '✅ Yes' : '❌ No'}
        </span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Touch Points:</span>
        <span className="font-medium text-gray-900">{info.maxTouchPoints}</span>
      </div>
      <div className="pt-2 border-t border-gray-200 mt-2">
        <p className="text-gray-500 break-all">{info.userAgent}</p>
      </div>
    </div>
  )
}
