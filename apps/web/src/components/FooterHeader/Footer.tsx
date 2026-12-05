import CatIcon from "../../assets/cat.ico";

export default function Footer() {
    const linkClass =
        "text-[#e5a965] hover:text-[#fdf6e2] hover:underline transition-colors";
    const titleClass =
        "text-[#fdf6e2] font-bold uppercase text-sm tracking-wider mb-1";

    return (
        <footer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 bg-[#b45309] text-[#fdf6e2] border-t-2 border-[#d97706] p-10 w-full">
            <aside className="flex flex-col items-start gap-3">
                <img
                    src={CatIcon}
                    alt="cat-image"
                    className="w-[120px] h-[120px] object-contain rounded-xl border-2 border-transparent hover:border-[#d97706] hover:-translate-y-[3px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />
                <a
                    className={`${linkClass} font-medium`}
                    href="https://github.com/6gDav/Meowzeum"
                    target="_blank"
                    rel="noreferrer"
                >
                    Meowzeum on Github
                </a>
            </aside>
            <nav className="flex flex-col items-start gap-3">
                <h6 className={titleClass}>Contributors</h6>

                <div className="flex flex-col gap-3 py-1">
                    <a
                        href="https://github.com/6gDav"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="6gDav"
                        className="group flex items-center gap-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1.5"
                    >
                        <img
                            src="https://github.com/6gDav.png?size=128"
                            alt="6gDav"
                            className="h-8 w-8 shrink-0 rounded-full object-cover bg-[#78350f] ring-2 ring-[#b45309] group-hover:ring-[#fdf6e2] group-hover:scale-105 shadow-md transition-all duration-300"
                        />
                        <span className="text-base font-semibold text-[#fdf6e2] group-hover:text-[#fbbf24] transition-colors duration-200">
                            @6gDav
                        </span>
                    </a>

                    <a
                        href="https://github.com/strwastaken"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="strwastaken"
                        className="group flex items-center gap-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1.5"
                    >
                        <img
                            src="https://github.com/strwastaken.png?size=128"
                            alt="strwastaken"
                            className="h-8 w-8 shrink-0 rounded-full object-cover bg-[#78350f] ring-2 ring-[#b45309] group-hover:ring-[#fdf6e2] group-hover:scale-105 shadow-md transition-all duration-300"
                        />
                        <span className="text-base font-semibold text-[#fdf6e2] group-hover:text-[#fbbf24] transition-colors duration-200">
                            @strwastaken
                        </span>
                    </a>

                    <a
                        href="https://github.com/RedstoneGyerek"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="RedstoneGyerek"
                        className="group flex items-center gap-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1.5"
                    >
                        <img
                            src="https://github.com/RedstoneGyerek.png?size=128"
                            alt="RedstoneGyerek"
                            className="h-8 w-8 shrink-0 rounded-full object-cover bg-[#78350f] ring-2 ring-[#b45309] group-hover:ring-[#fdf6e2] group-hover:scale-105 shadow-md transition-all duration-300"
                        />
                        <span className="text-base font-semibold text-[#fdf6e2] group-hover:text-[#fbbf24] transition-colors duration-200">
                            @RedstoneGyerek
                        </span>
                    </a>
                </div>
            </nav>

            <nav className="flex flex-col items-start gap-2">
                <h6 className={titleClass}>Programming Tools</h6>
                <a className={linkClass} href="https://tailwindcss.com/" target="_blank" rel="noreferrer">Tailwind CSS (Design)</a>
                <a className={linkClass} href="https://tanstack.com/start/latest" target="_blank" rel="noreferrer">TanStack Start (Meta Framework)</a>
                <a className={linkClass} href="https://react.dev/" target="_blank" rel="noreferrer">React (Frontend)</a>
                <a className={linkClass} href="https://hono.dev/" target="_blank" rel="noreferrer">Hono (Backend)</a>
                <a className={linkClass} href="https://bun.com/" target="_blank" rel="noreferrer">Bun (Compiler)</a>
                <a className={linkClass} href="https://github.com/6gDav/GetACat_Frontend" target="_blank" rel="noreferrer">6gDav/GetACat</a>
            </nav>

            <nav className="flex flex-col items-start gap-2">
                <h6 className={titleClass}>Licence</h6>
                <a className={linkClass} href="https://opensource.org/license/mit" target="_blank" rel="noreferrer">MIT (Licence)</a>
            </nav>
        </footer>
    );
}