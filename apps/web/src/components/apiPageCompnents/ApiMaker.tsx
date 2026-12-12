import { useState } from 'react'
import CatSelect from './CatSelect'
import { API_URL } from './apiurl'

function UrlBox({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (e) {
      console.error('Copy failed', e)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      title="Click to copy"
      className="mt-4 flex w-full items-center justify-between gap-4 rounded-2xl bg-[#fdf6e2] p-4 text-left transition hover:bg-[#f9ecc8] focus:outline-none focus:ring-2 focus:ring-[#d97706]/30"
    >
      <code className="break-all text-sm font-semibold text-stone-700">{url}</code>
      <span className="shrink-0 text-xs font-extrabold uppercase tracking-wide text-[#9a4f0a]">
        {copied ? 'Copied!' : 'Copy'}
      </span>
    </button>
  )
}

export function Images() {
  return (
    <div>
      <h3 className="font-serif text-2xl font-bold text-[#713f12]">Images</h3>
      <p className="mt-2 text-sm text-stone-600">Returns a random cat image.</p>
      <UrlBox url={`${API_URL}/get-a-cat-image`} />
    </div>
  )
}

export function CatDetails() {
  const [choicedName, setChoicedName] = useState('')
  const [choicedInfo, setChoicedInfo] = useState('')

  const getInfoURL = `${API_URL}/get-a-cat-info/${choicedName || '{name}'}`
  const getInfoURLWithProp = `${API_URL}/get-a-cat-info-datail/${choicedName || '{name}'}/${choicedInfo || '{property}'}`

  return (
    <div>
      <h3 className="font-serif text-2xl font-bold text-[#713f12]">Cat Details</h3>

      <div className="mt-5">
        <CatSelect
          onCatChange={setChoicedName}
          url={`${API_URL}/get-a-cat-info-datail/get-all-names/`}
          cache_key="cached_cat_names"
          nameOrprop="Name"
        />
        <UrlBox url={getInfoURL} />
      </div>

      <hr className="my-7 border-[#d97706]/15" />

      <div>
        <CatSelect
          onCatChange={setChoicedInfo}
          url={`${API_URL}/get-a-cat-info-datail/get-all-properties/`}
          cache_key="cached_cat_properties"
          nameOrprop="Propertie"
        />
        <UrlBox url={getInfoURLWithProp} />
      </div>
    </div>
  )
}