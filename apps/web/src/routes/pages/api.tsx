import { createFileRoute } from '@tanstack/react-router'
import { CatDetails, Images } from '#/components/apiPageCompnents/ApiMaker'

export const Route = createFileRoute('/pages/api')({
    component: Api,
})

const cardClasses =
    'rounded-3xl border border-[#d97706]/15 bg-white p-6 shadow-md shadow-[#d97706]/10 sm:p-8'

function Api() {
    return (
        <div className="min-h-screen bg-[#fdf6e2] text-stone-800">
            <main className="mx-auto max-w-3xl animate-fadeIn px-5 py-12 sm:px-8 sm:py-16">
                <header className="mb-8">
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#b45309]">
                        For developers
                    </p>
                    <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#713f12] sm:text-4xl">
                        Api
                    </h1>
                    <p className="mt-4 max-w-lg leading-7 text-stone-600">
                        Here you can build your own API variation.
                    </p>
                </header>

                <div className="space-y-6">
                    <section className={cardClasses}>
                        <Images />
                    </section>

                    <section className={cardClasses}>
                        <CatDetails />
                    </section>
                </div>
            </main>
        </div>
    )
}