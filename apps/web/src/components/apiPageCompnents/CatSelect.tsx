import { useEffect, useId, useState } from 'react'

interface CatSelectProps {
  onCatChange: (catName: string) => void
  url: string
  cache_key: string
  nameOrprop: 'Name' | 'Propertie'
}

function CatSelect({ onCatChange, url, cache_key, nameOrprop }: CatSelectProps) {
  const selectId = useId()
  const placeholder = `Pick a cat ${nameOrprop.toLowerCase()}`

  const [catNames, setCatNames] = useState<string[]>(() => {
    const saved = sessionStorage.getItem(cache_key)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      } catch (e) {
        console.error('Invalid cache data...', e)
        sessionStorage.removeItem(cache_key)
      }
    }
    return []
  })
  const [isLoading, setIsLoading] = useState(catNames.length === 0)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (catNames.length > 0) return

    const controller = new AbortController()
    setIsLoading(true)
    setError(null)

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`The service returned ${res.status}.`)
        return res.json()
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) throw new Error('The service returned invalid data.')
        setCatNames(data)
        sessionStorage.setItem(cache_key, JSON.stringify(data))
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load options.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [url, cache_key, catNames.length, reloadKey])

  return (
    <div>
      <label htmlFor={selectId} className="block text-sm font-bold text-[#713f12]">
        Choose a cat {nameOrprop.toLowerCase()}
      </label>
      <select
        id={selectId}
        defaultValue=""
        disabled={isLoading || catNames.length === 0}
        onChange={(e) => onCatChange(e.target.value)}
        className="mt-2 w-full max-w-sm rounded-xl border border-[#d97706]/25 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-[#d97706] focus:ring-2 focus:ring-[#d97706]/15 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="" disabled>
          {isLoading ? 'Loading…' : placeholder}
        </option>
        {catNames.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {error && (
        <div role="alert" className="mt-3 text-sm text-red-800">
          <p>Options could not be loaded: {error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-1 font-bold underline"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  )
}

export default CatSelect