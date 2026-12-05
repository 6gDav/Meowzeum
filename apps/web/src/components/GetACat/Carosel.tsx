import { useState } from 'react'

interface CaroselProps {
  res: string[]
  onImageError?: () => void
}

function Carosel({ res, onImageError }: CaroselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  if (res.length === 0) return null

  const showPrevious = () => {
    setCurrentIndex((index) => (index === 0 ? res.length - 1 : index - 1))
  }

  const showNext = () => {
    setCurrentIndex((index) => (index === res.length - 1 ? 0 : index + 1))
  }

  return (
    <div
      aria-label="Cat image carousel"
      aria-roledescription="carousel"
      className="relative size-full"
    >
      <img
        src={res[currentIndex]}
        alt={`Featured cat ${currentIndex + 1}`}
        className="absolute inset-0 size-full object-cover"
        onError={onImageError}
      />
      {res.length > 1 && (
        <>
          <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous cat"
              className="grid size-10 place-items-center rounded-full bg-[#fffaf0]/95 text-lg font-bold text-[#713f12] shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next cat"
              className="grid size-10 place-items-center rounded-full bg-[#fffaf0]/95 text-lg font-bold text-[#713f12] shadow transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b45309]"
            >
              ›
            </button>
          </div>
          <p
            aria-live="polite"
            className="absolute bottom-5 left-5 rounded-full bg-[#fffaf0]/95 px-3 py-1.5 text-xs font-extrabold text-[#713f12]"
          >
            {currentIndex + 1} / {res.length}
          </p>
        </>
      )}
    </div>
  )
}

export default Carosel
