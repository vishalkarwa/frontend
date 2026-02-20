import { useState } from 'react'

const GROQ_API_KEY = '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'

const OPENAI_DEFAULT_MODEL = 'gpt-4o-mini'

export function useAI() {
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState('')
  const [error, setError] = useState(null)

  const getClient = (provider) => {
    if (provider === 'openai') {
      return window.openai
    }
    return window.puter.ai
  }

  const getDefaultModel = (provider, mode = 'chat') => {
    if (provider === 'openai') {
      if (mode === 'image') return 'dall-e-3'
      return OPENAI_DEFAULT_MODEL
    }
    if (mode === 'image') return 'grok-2-image'
    return 'grok-2-1212'
  }

  const chat = async (message, options = {}) => {
    const { provider = 'groq', ...opts } = options
    setIsLoading(true)
    setError(null)
    setResponse('')

    try {
      if (provider === 'groq') {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: opts.model || 'llama-3.3-70b-versatile',
            messages: typeof message === 'string' 
              ? [{ role: 'user', content: message }]
              : message,
            stream: opts.stream || false,
            temperature: 0.7,
            max_tokens: 2000
          })
        })
        
        console.log('Groq API response status:', response.status)
        
        if (!response.ok) {
          const errorData = await response.json()
          console.error('Groq API error:', errorData)
          throw new Error(`Groq API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
        }

        if (opts.stream) {
          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let fullResponse = ''
          
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            const chunk = decoder.decode(value)
            const lines = chunk.split('\n').filter(line => line.startsWith('data: '))
            for (const line of lines) {
              const data = line.slice(6)
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                const content = parsed.choices?.[0]?.delta?.content || ''
                fullResponse += content
                setResponse(fullResponse)
              } catch (e) {}
            }
          }
          return fullResponse
        } else {
          const data = await response.json()
          const content = data.choices?.[0]?.message?.content || ''
          setResponse(content)
          return content
        }
      }

      const client = getClient(provider)
      const model = opts.model || getDefaultModel(provider, 'chat')

      if (opts.stream) {
        const result = await client.chat(message, {
          model,
          stream: true,
          ...opts
        })
        
        let fullResponse = ''
        for await (const part of result) {
          fullResponse += part.text
          setResponse(fullResponse)
        }
        return fullResponse
      } else {
        const result = await client.chat(message, {
          model,
          ...opts
        })
        const content = result.message?.content || result.content || ''
        setResponse(content)
        return content
      }
    } catch (err) {
      console.error('Chat error:', err)
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const generateImage = async (prompt, options = {}) => {
    const { provider = 'puter', ...opts } = options
    setIsLoading(true)
    setError(null)

    try {
      const client = getClient(provider)
      const model = opts.model || getDefaultModel(provider, 'image')

      if (provider === 'openai') {
        const result = await client.images.generate({
          model,
          prompt,
          n: 1,
          size: opts.size || '1024x1024'
        })
        return result.data[0].url
      }

      const result = await client.txt2img({
        prompt,
        model,
        provider: 'xai',
        ...opts
      })
      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const analyzeImage = async (imageUrl, question, options = {}) => {
    const { provider = 'puter', ...opts } = options
    setIsLoading(true)
    setError(null)

    try {
      const client = getClient(provider)
      const model = opts.model || getDefaultModel(provider, 'chat')

      if (provider === 'openai') {
        const result = await client.chat.completions.create({
          model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: question },
                { type: 'image_url', image_url: { url: imageUrl } }
              ]
            }
          ]
        })
        const content = result.choices[0]?.message?.content || ''
        setResponse(content)
        return content
      }

      const result = await client.chat(
        question,
        imageUrl,
        { model, ...opts }
      )
      const content = result.message?.content || result.content || ''
      setResponse(content)
      return content
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    chat,
    generateImage,
    analyzeImage,
    isLoading,
    response,
    error
  }
}
