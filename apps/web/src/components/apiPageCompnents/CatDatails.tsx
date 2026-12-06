import { useEffect, useState } from 'react'
import { API_URL } from './apiurl'

interface CatDetailsData {
  id: string
  name: string
  lifespan: string
  avg_weight: number
  colors: string
  character: string
  image: string
}

function isCatDetailsData(value: unknown): value is CatDetailsData {
  if (typeof value !== 'object' || value === null) return false

  const cat = value as Record<string, unknown>
  return typeof cat.id === 'string'
    && typeof cat.name === 'string'
    && typeof cat.lifespan === 'string'
    && typeof cat.avg_weight === 'number'
    && typeof cat.colors === 'string'
    && typeof cat.character === 'string'
    && typeof cat.image === 'string'
}

function CatDetails() {
  const [catNames, setCatNames] = useState<string[]>([])
  const [selectedCat, setSelectedCat] = useState('')
  const [catDetails, setCatDetails] = useState<CatDetailsData | null>(null)
  const [namesError, setNamesError] = useState<string | null>(null)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const [isLoadingNames, setIsLoadingNames] = useState(true)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [namesReloadKey, setNamesReloadKey] = useState(0)
  const [detailsReloadKey, setDetailsReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCatNames() {
      setIsLoadingNames(true)
      setNamesError(null)

      try {
        const response = await fetch(`${API_URL}/get-a-cat-info-datail/get-all-names/`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`The cat list service returned ${response.status}.`)
        }

        const result: unknown = await response.json()
        const names: string[] = Array.isArray(result)
          ? result.filter((name): name is string => typeof name === 'string' && name.trim().length > 0)
          : []

        if (names.length === 0) {
          throw new Error('The cat list service did not return any breeds.')
        }

        setCatNames(names)
        setSelectedCat((currentCat) => currentCat || names[0] || '')
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setNamesError(fetchError instanceof Error ? fetchError.message : 'Unable to load cat breeds.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingNames(false)
      }
    }

    void loadCatNames()
    return () => controller.abort()
  }, [namesReloadKey])

  useEffect(() => {
    if (!selectedCat) {
      setCatDetails(null)
      return
    }

    const controller = new AbortController()

    async function loadCatDetails() {
      setCatDetails(null)
      setDetailsError(null)
      setIsLoadingDetails(true)

      try {
        const response = await fetch(
          `${API_URL}/get-a-cat-info/${encodeURIComponent(selectedCat)}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error(`The cat details service returned ${response.status}.`)
        }

        const result: unknown = await response.json()
        if (!isCatDetailsData(result)) {
          throw new Error('The cat details service returned invalid information.')
        }

        setCatDetails(result)
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setDetailsError(fetchError instanceof Error ? fetchError.message : 'Unable to load cat details.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingDetails(false)
      }
    }

    void loadCatDetails()
    return () => controller.abort()
  }, [selectedCat, detailsReloadKey])

  return (
    <section
      id="cat-details"
      aria-labelledby="cat-details-heading"
      className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20"
    >
      <div className="rounded-[2rem] border border-[#d97706]/15 bg-[#fffaf0]/75 p-6 shadow-[0_20px_65px_-42px_rgba(120,53,15,0.35)] sm:p-9">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#b45309]">
              Get to know the cats
            </p>
            <h2
              id="cat-details-heading"
              className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#713f12] sm:text-4xl"
            >
              Curious about a breed?
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-stone-600">
              The featured photo is randomly selected. Choose a breed to explore its
              typical traits, lifespan, and more.
            </p>

            <label htmlFor="cat-breed" className="mt-6 block text-sm font-bold text-[#713f12]">
              Choose a cat breed
            </label>
            <select
              id="cat-breed"
              value={selectedCat}
              onChange={(event) => setSelectedCat(event.target.value)}
              disabled={isLoadingNames || catNames.length === 0}
              className="mt-2 w-full max-w-sm rounded-xl border border-[#d97706]/25 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-[#d97706] focus:ring-2 focus:ring-[#d97706]/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoadingNames && <option value="">Loading breeds…</option>}
              {!isLoadingNames && catNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>

            {namesError && (
              <div role="alert" className="mt-4 text-sm text-red-800">
                <p>Breeds could not be loaded: {namesError}</p>
                <button
                  type="button"
                  onClick={() => setNamesReloadKey((key) => key + 1)}
                  className="mt-2 font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          <div aria-busy={isLoadingDetails} className="min-h-64">
            {isLoadingDetails && (
              <p role="status" className="rounded-3xl bg-white/80 p-8 text-center text-stone-500">
                Finding breed details…
              </p>
            )}
            {detailsError && (
              <div role="alert" className="rounded-3xl border border-red-200 bg-white p-6 text-sm text-red-800">
                <p>Breed details could not be loaded: {detailsError}</p>
                <button
                  type="button"
                  onClick={() => setDetailsReloadKey((key) => key + 1)}
                  className="mt-3 font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}
            {catDetails && (
              <article className="grid overflow-hidden rounded-3xl border border-[#d97706]/15 bg-white shadow-sm sm:grid-cols-[0.8fr_1.2fr]">
                <img
                  src={catDetails.image}
                  alt={`${catDetails.name} cat`}
                  className="h-56 w-full bg-[#f7e8c7] object-cover sm:h-full sm:min-h-72"
                />
                <div className="p-5 sm:p-7">
                  <h3 className="font-serif text-2xl font-bold text-[#713f12]">{catDetails.name}</h3>
                  <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#fdf6e2] p-4">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-[#9a4f0a]">Lifespan</dt>
                      <dd className="mt-1 text-sm font-semibold text-stone-700">{catDetails.lifespan} years</dd>
                    </div>
                    <div className="rounded-2xl bg-[#fdf6e2] p-4">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-[#9a4f0a]">Average weight</dt>
                      <dd className="mt-1 text-sm font-semibold text-stone-700">{catDetails.avg_weight} kg</dd>
                    </div>
                    <div className="rounded-2xl bg-[#fdf6e2] p-4 sm:col-span-2">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-[#9a4f0a]">Common colors</dt>
                      <dd className="mt-1 text-sm leading-6 text-stone-700">{catDetails.colors}</dd>
                    </div>
                    <div className="rounded-2xl bg-[#fdf6e2] p-4 sm:col-span-2">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-[#9a4f0a]">Personality</dt>
                      <dd className="mt-1 text-sm leading-6 text-stone-700">{catDetails.character}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CatDetails