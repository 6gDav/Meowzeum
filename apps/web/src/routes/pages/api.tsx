import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

import ApiMaker from '#/components/apiPageCompnents/ApiMaker'
import { API_URL } from '#/components/apiPageCompnents/apiurl'
import CatDetails from '#/components/apiPageCompnents/CatDatails'

export const Route = createFileRoute('/pages/api')({
    component: Api,
})

const CACHE_KEY = 'cached_cat_images'

function readCache(): string[] {
    try {
        const saved = sessionStorage.getItem(CACHE_KEY)
        const parsed: unknown = saved ? JSON.parse(saved) : []
        return Array.isArray(parsed)
            ? parsed.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
            : []
    } catch {
        return []
    }
}

const arrowClass =
    'flex h-10 w-10 items-center justify-center rounded-full bg-[#fffaf0]/90 text-[#713f12] shadow-md transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]'

function Api() {
    const [imageUrls, setImageUrls] = useState<string[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        async function loadCatImages() {
            setImageUrls([])
            setCurrentIndex(0)
            setError(null)

            // Use the cached images on first load; "Another cat" / "Try again" always fetches fresh ones.
            if (reloadKey === 0) {
                const cached = readCache()
                if (cached.length > 0) {
                    setImageUrls(cached)
                    return
                }
            }

            try {
                const response = await fetch(`${API_URL}/get-a-cat-image`, { signal: controller.signal })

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

                try {
                    sessionStorage.setItem(CACHE_KEY, JSON.stringify(images))
                } catch {
                    // Caching is optional, ignore storage errors.
                }

                setImageUrls(images)
            } catch (fetchError) {
                if (!controller.signal.aborted) {
                    setError(fetchError instanceof Error ? fetchError.message : 'Unable to load cat images.')
                }
            }
        }

        void loadCatImages()
        return () => controller.abort()
    }, [reloadKey])

    const showPrev = () =>
        setCurrentIndex((index) => (index === 0 ? imageUrls.length - 1 : index - 1))

    const showNext = () =>
        setCurrentIndex((index) => (index === imageUrls.length - 1 ? 0 : index + 1))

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
                                hash="registration"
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
                            <>
                                <img
                                    key={currentIndex}
                                    src={imageUrls[currentIndex]}
                                    alt={`Cat ${currentIndex + 1} of ${imageUrls.length}`}
                                    className="h-full w-full object-cover"
                                    onError={() => {
                                        setImageUrls([])
                                        setError('The selected cat image could not be displayed.')
                                    }}
                                />

                                <div className="absolute left-4 right-4 top-1/2 flex -translate-y-1/2 justify-between">
                                    <button type="button" onClick={showPrev} className={arrowClass} aria-label="Previous cat">
                                        ❮
                                    </button>
                                    <button type="button" onClick={showNext} className={arrowClass} aria-label="Next cat">
                                        ❯
                                    </button>
                                </div>

                                <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
                                    {imageUrls.map((_, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setCurrentIndex(i)}
                                            aria-label={`Go to cat ${i + 1}`}
                                            aria-current={i === currentIndex}
                                            className={`h-2.5 w-2.5 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309] ${i === currentIndex ? 'bg-[#d97706]' : 'bg-[#fffaf0]/80 hover:bg-white'
                                                }`}
                                        />
                                    ))}
                                </div>
                            </>
                        ) : error ? (
                            <div role="alert" className="max-w-sm px-6 text-center">
                                <p className="font-bold text-[#713f12]">We couldn't find any cats.</p>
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
                                Finding lovely cats for you…
                            </p>
                        )}
                    </div>
                </section>
                <CatDetails />
                <ApiMaker />
            </main>
        </div>
    )
}