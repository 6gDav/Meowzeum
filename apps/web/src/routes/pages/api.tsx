import { createFileRoute } from '@tanstack/react-router'
import ApiMaker from '#/components/apiPageCompnents/ApiMaker'

export const Route = createFileRoute('/pages/api')({
    component: Api,
})

function Api() {
    return (
        <div className="min-h-screen bg-[#fdf6e2] text-stone-800">
            <main>
                <ApiMaker />
            </main>
        </div>
    )
}