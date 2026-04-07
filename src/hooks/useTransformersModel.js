import { useCallback } from 'react'
import { pipeline, env, AutoProcessor, AutoModelForImageTextToText, load_image } from '@huggingface/transformers'
import { useAppStore } from '../store/appStore'
import { MODELS } from '../utils/modelConfig'

export function useTransformersModel() {
  const {
    setModel,
    setLoadedModel,
    setIsModelLoaded,
    setIsModelLoading,
    setModelLoadProgress,
    setModelError
  } = useAppStore()

  const loadModel = useCallback(async (hfToken = null, modelKey) => {
    const { loadedModels } = useAppStore.getState()

    // Return cached instance if already loaded
    if (loadedModels[modelKey]) {
      setModel(loadedModels[modelKey])
      setIsModelLoaded(true)
      return
    }

    const modelConfig = MODELS[modelKey]
    if (!modelConfig) throw new Error(`Unknown model key: ${modelKey}`)

    try {
      setIsModelLoading(true)
      setModelError(null)
      setModelLoadProgress(0)

      const token = hfToken || import.meta.env.VITE_HF_TOKEN || localStorage.getItem('hf_token')
      if (token) {
        env.authToken = token
        console.log('✅ HF token set')
      }
      env.allowLocalModels = false
      env.allowRemoteModels = true

      const progressHandler = (progress) => {
        if (progress.status === 'downloading' && progress.total > 0) {
          setModelLoadProgress(Math.round((progress.loaded / progress.total) * 100))
        } else if (progress.status === 'loading') {
          setModelLoadProgress(99)
        }
      }

      const gpuAdapter = navigator.gpu
        ? await navigator.gpu.requestAdapter().catch(() => null)
        : null
      const device = gpuAdapter ? 'webgpu' : 'wasm'
      console.log(`Loading ${modelConfig.name} on device: ${device}`)

      let instance

      if (modelConfig.type === 'pipeline') {
        // Text-only: pipeline() API
        instance = await pipeline(
          'text-generation',
          modelConfig.id,
          { dtype: modelConfig.dtype, device, progress_callback: progressHandler }
        )
      } else {
        // Multimodal: AutoProcessor + AutoModelForImageTextToText
        const processor = await AutoProcessor.from_pretrained(modelConfig.id, {
          progress_callback: progressHandler
        })
        const model = await AutoModelForImageTextToText.from_pretrained(modelConfig.id, {
          dtype: modelConfig.dtype,
          device,
          progress_callback: progressHandler
        })
        instance = { processor, model, isMultimodal: true }
      }

      setLoadedModel(modelKey, instance)
      setModel(instance)
      setModelLoadProgress(100)
      setIsModelLoaded(true)
      setIsModelLoading(false)
      console.log(`✅ ${modelConfig.name} loaded successfully`)

    } catch (error) {
      console.error('❌ Model loading failed:', error)
      const detail = [
        error.message,
        error.cause?.message,
        error.status ? `HTTP ${error.status}` : null,
        typeof error === 'number' ? `ONNX error code: ${error}` : null
      ].filter(Boolean).join(' | ')
      setModelError(detail || `Failed to load model (raw: ${String(error)})`)
      setIsModelLoading(false)
      setModelLoadProgress(0)
    }
  }, [setModel, setLoadedModel, setIsModelLoaded, setIsModelLoading, setModelLoadProgress, setModelError])

  const generate = useCallback(async (userMessage, imageFile = null, modelKey) => {
    const { loadedModels } = useAppStore.getState()
    const instance = loadedModels[modelKey]
    const modelConfig = MODELS[modelKey]
    if (!instance) throw new Error('Model not loaded')

    if (instance.isMultimodal) {
      // Multimodal generation (Gemma 3n E2B)
      const { processor, model } = instance
      const contentParts = []
      if (imageFile) contentParts.push({ type: 'image' })
      contentParts.push({ type: 'text', text: userMessage })

      const messages = [{ role: 'user', content: contentParts }]
      const prompt = processor.apply_chat_template(messages, { add_generation_prompt: true })
      const image = imageFile ? await load_image(imageFile) : null
      const inputs = await processor(prompt, image, null, { add_special_tokens: false })

      const outputs = await model.generate({
        ...inputs,
        max_new_tokens: modelConfig.defaultMaxNewTokens,
        do_sample: false
      })

      // Decode only newly generated tokens
      const decoded = processor.batch_decode(
        outputs.slice(null, [inputs.input_ids.dims.at(-1), null]),
        { skip_special_tokens: true }
      )
      return decoded[0]

    } else {
      // Text-only generation (Gemma 3 1B)
      const messages = [
        { role: 'system', content: modelConfig.systemPrompt },
        { role: 'user', content: userMessage }
      ]
      const output = await instance(messages, {
        max_new_tokens: modelConfig.defaultMaxNewTokens,
        do_sample: false
      })
      return output[0].generated_text.at(-1).content
    }
  }, [])

  const switchModel = useCallback(async (hfToken, newModelKey) => {
    const state = useAppStore.getState()
    state.setSelectedModelKey(newModelKey)
    state.clearChat()
    if (state.loadedModels[newModelKey]) {
      state.setModel(state.loadedModels[newModelKey])
      state.setIsModelLoaded(true)
    } else {
      state.setIsModelLoaded(false)
      await loadModel(hfToken, newModelKey)
    }
  }, [loadModel])

  return { loadModel, generate, switchModel }
}
