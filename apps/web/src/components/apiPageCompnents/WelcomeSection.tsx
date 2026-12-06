//!!!! Unused
import { Link } from '@tanstack/react-router'

function WelcomeSection() {
    return (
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
    )
}

export default WelcomeSection
