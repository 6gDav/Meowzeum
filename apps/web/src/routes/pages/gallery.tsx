import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import Carosel from '#/components/GetACat/Carosel'
import CatDatails from '#/components/GetACat/CatDatails'

export const Route = createFileRoute('/pages/gallery')({
  component: Gallery,
})

function Gallery() {
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCatImage() {
      setImageUrls([])
      setError(null)

      try {
        const response = await fetch('https://meowzeum-api.onrender.com/', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`The cat image service returned ${response.status}.`)
        }

        const result: unknown = await response.json()
        const images: string[] = Array.isArray(result)
          ? result.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
          : []

        if (images.length === 0) {
          throw new Error('The cat image service did not return any images.')
        }

        setImageUrls(images)
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Unable to load a cat image.')
        }
      }
    }

    void loadCatImage()
    return () => controller.abort()
  }, [reloadKey])

  return (
    <div className="min-h-screen bg-[#fdf6e2] text-stone-800">
      <main>
        <section
          id="collection"
          className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16"
        >
          <div>
            <p className="mb-5 inline-flex rounded-full border border-[#d97706]/20 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#b45309]">
              A little corner of the internet for cats
            </p>
            <h1 className="max-w-2xl font-serif text-4xl font-bold leading-[1.05] tracking-tight text-[#713f12] sm:text-6xl">
              Welcome to the
              <span className="text-[#d97706]"> Meowzeum</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">
              Take a moment, meet a lovely cat, and find your new favorite in our
              ever-growing gallery.
            </p>
            <div id="about" className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Link
                to="/pages/auth"
                className="rounded-full bg-[#d97706] px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-[#b45309]/15 transition hover:-translate-y-0.5 hover:bg-[#b45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]"
              >
                Join the Meowzeum
              </Link>
              <p className="text-sm text-stone-500">A cozy collection, made for cat people.</p>
            </div>
          </div>

          <div
            aria-busy={imageUrls.length === 0 && !error}
            className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[2rem] border border-[#d97706]/25 bg-[#f7e8c7] shadow-[0_24px_70px_-35px_rgba(120,53,15,0.4)]"
          >
            {imageUrls.length > 0 ? (
              <Carosel
                key={reloadKey}
                res={imageUrls}
                onImageError={() => {
                  setImageUrls([])
                  setError('The selected cat image could not be displayed.')
                }}
              />
            ) : error ? (
              <div role="alert" className="max-w-sm px-6 text-center">
                <p className="font-bold text-[#713f12]">We couldn't find a cat image.</p>
                <p className="mt-2 text-sm leading-6 text-stone-600">{error}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-5 rounded-full bg-[#d97706] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#b45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]"
                >
                  Try again
                </button>
              </div>
            ) : (
              <p role="status" className="px-6 text-center text-sm font-semibold text-[#9a4f0a]">
                Finding a lovely cat for you…
              </p>
            )}
            <span className="absolute left-6 top-6 rounded-full bg-[#fffaf0]/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9a4f0a] sm:left-8 sm:top-8">
              Featured
            </span>
            {imageUrls.length > 0 && (
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="absolute bottom-5 right-5 rounded-full bg-[#fffaf0]/95 px-4 py-2 text-xs font-extrabold text-[#713f12] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]"
              >
                Another cat
              </button>
            )}
          </div>
        </section>
        <CatDatails />
      </main>
    </div>
  )
}
