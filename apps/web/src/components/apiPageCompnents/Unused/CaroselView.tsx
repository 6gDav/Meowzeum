//!!!! Unused
import { useEffect, useState } from "react";

const API_URL = "https://meowzeum-api.onrender.com/get-a-cat-image";
const CACHE_KEY = "cached_cat_images";

function CaroselView() {
    const [images, setImages] = useState<string[]>(() => {
        try {
            const saved = sessionStorage.getItem(CACHE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(images.length === 0);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (images.length > 0) return;

        let cancelled = false;

        fetch(API_URL)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json() as Promise<string[]>;
            })
            .then((data) => {
                if (cancelled) return;
                setImages(data);
                sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
            })
            .catch((err) => {
                console.error(err);
                if (!cancelled) setError(true);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [images.length]);

    if (loading) {
        return (
            <div className="flex h-64 w-full items-center justify-center text-amber-700">
                Cats are loading... 🐱
            </div>
        );
    }

    if (error || images.length === 0) {
        return (
            <div className="flex h-64 w-full items-center justify-center text-amber-700">
                Couldn't load the cats right now.
            </div>
        );
    }

    const handlePrev = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    const arrowClass =
        "flex h-10 w-10 items-center justify-center rounded-full bg-amber-50/80 text-amber-900 shadow-md transition hover:bg-amber-100 cursor-pointer";

    return (
        <div className="mx-auto w-full max-w-[700px] px-4 md:px-0">
            <div className="relative flex w-full justify-center">
                <img
                    key={currentIndex}
                    src={images[currentIndex]}
                    alt={`Slide ${currentIndex + 1}`}
                    className="max-h-125 w-full rounded-xl object-contain"
                />

                <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 justify-between">
                    <button onClick={handlePrev} className={arrowClass} aria-label="Previous">
                        ❮
                    </button>
                    <button onClick={handleNext} className={arrowClass} aria-label="Next">
                        ❯
                    </button>
                </div>
            </div>

            <div className="mt-3 flex justify-center gap-2">
                {images.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentIndex(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className={`h-2.5 w-2.5 rounded-full transition ${i === currentIndex ? "bg-amber-600" : "bg-amber-200 hover:bg-amber-300"
                            }`}
                    />
                ))}
            </div>
        </div>
    );
}

export default CaroselView;