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

const tabs = ['Images', 'Cat Details'] as const
type Tab = (typeof tabs)[number]

function ApiMaker() {
  const [activeTab, setActiveTab] = useState<Tab>('Images')
  const [choicedName, setChoicedName] = useState('')
  const [choicedInfo, setChoicedInfo] = useState('')

  const getInfoURL = `${API_URL}/get-a-cat-info/${choicedName || '{name}'}`
  const getInfoURLWithProp = `${API_URL}/get-a-cat-info-datail/${choicedName || '{name}'}/${choicedInfo || '{property}'}`

  return (
    <section
      aria-labelledby="api-heading"
      className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20"
    >
      <div className="rounded-[2rem] border border-[#d97706]/15 bg-[#fffaf0]/75 p-6 shadow-[0_20px_65px_-42px_rgba(120,53,15,0.35)] sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#b45309]">
          For developers
        </p>
        <h1
          id="api-heading"
          className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#713f12] sm:text-4xl"
        >
          Api
        </h1>
        <p className="mt-4 max-w-lg leading-7 text-stone-600">
          Here you can build your own API variation.
        </p>

        <div
          role="tablist"
          className="mt-8 inline-flex rounded-xl border border-[#d97706]/15 bg-[#fdf6e2] p-1"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`tab-${tab}`}
              aria-selected={activeTab === tab}
              aria-controls={`panel-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                activeTab === tab
                  ? 'bg-white text-[#713f12] shadow-sm'
                  : 'text-[#9a4f0a] hover:text-[#713f12]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-[#d97706]/15 bg-white p-5 shadow-sm sm:p-7">
          {activeTab === 'Images' && (
            <div role="tabpanel" id="panel-Images" aria-labelledby="tab-Images">
              <h3 className="font-serif text-2xl font-bold text-[#713f12]">Images</h3>
              <p className="mt-2 text-sm text-stone-600">Returns a random cat image.</p>
              <UrlBox url={`${API_URL}/get-a-cat-image`} />
            </div>
          )}

          {activeTab === 'Cat Details' && (
            <div role="tabpanel" id="panel-Cat Details" aria-labelledby="tab-Cat Details">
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
          )}
        </div>
      </div>
    </section>
  )
}

export default ApiMaker