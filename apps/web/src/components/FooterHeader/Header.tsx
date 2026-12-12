import { currentUserQueryOptions } from "#/server/functions/auth/getCurrentUser";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import CatIcon from "../../assets/cat.ico";

const ACTIVE_LINK_PROPS = {
  className: "bg-[#e5a965]/30 text-[#92400e] font-semibold",
};

const BASE_LINK_CLASSES =
  "rounded-lg font-medium text-[#b45309] hover:bg-[#e5a965]/20 hover:text-[#d97706] transition-colors";

function AuthButtons({ isMobile = false, onNavigate, }: {
  isMobile?: boolean; onNavigate?: () => void;
}) {
  const { data: user } = useSuspenseQuery(currentUserQueryOptions());

  const avatarSrc = user?.avatar
    ? user.avatar.startsWith("data:")
      ? user.avatar
      : `data:image/png;base64,${user.avatar}`
    : null;

  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase();

  if (user) {
    return (
      <Link
        to="/pages/profile"
        onClick={onNavigate}
        data-testid="header-profile-button"
        className={`flex items-center gap-2.5 rounded-full bg-[#fdf6e2] hover:bg-[#d97706]/15 border border-[#d97706]/30 transition-colors ${isMobile ? "mt-3 px-3 py-2 w-full" : "pl-1.5 pr-3.5 py-1"
          }`}
      >
        <div className="h-8 w-8 shrink-0 rounded-full overflow-hidden bg-[#fdf6e2] border border-[#d97706]/40 flex items-center justify-center">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user.firstName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-serif text-xs font-semibold text-[#b45309]">
              {initials}
            </span>
          )}
        </div>

        <span className="text-sm font-semibold text-[#b45309] truncate max-w-[140px]">
          {user.firstName}
        </span>
      </Link>
    );
  }

  return (
    <div
      className={
        isMobile
          ? "pt-3 mt-3 border-t border-[#e5a965]/60 flex flex-col gap-2"
          : "flex items-center gap-3"
      }
    >
      <Link
        to="/pages/auth"
        hash="login"
        onClick={onNavigate}
        className="text-center px-4 py-2 rounded-lg text-sm font-semibold text-[#b45309] border border-[#e5a965] hover:bg-[#e5a965]/20 transition-colors"
      >
        Log in
      </Link>
      <Link
        to="/pages/auth"
        hash="registration"
        onClick={onNavigate}
        className="text-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#d97706] hover:bg-[#b45309] text-[#fdf6e2] shadow-sm border border-[#b45309]/20 transition-colors"
      >
        Get Started
      </Link>
    </div>
  );
}

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#fdf6e2] border-b border-[#e5a965] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo */}
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#d97706] group-hover:bg-[#b45309] transition-colors flex items-center justify-center overflow-hidden">
              <img src={CatIcon} alt="Meowzeum logo" className="w-5 h-5 object-contain" />
            </div>
            <span className="font-bold text-xl tracking-tight text-[#b45309]">
              Meowzeum
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Home
            </Link>
            <Link
              to="/pages/api"
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              API
            </Link>
            <Link
              to="/pages/getacat"
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Get a Cat
            </Link>
            <Link
              to="/pages/community"
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Community
            </Link>
            <Link
              to="/pages/about"
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              About
            </Link>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center">
            <AuthButtons />
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-lg text-[#b45309] hover:text-[#fdf6e2] hover:bg-[#e5a965] focus:outline-none transition-colors"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">Open main menu</span>
              {!isMobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#fdf6e2] border-t border-[#e5a965]">
          <nav className="px-4 pt-3 pb-4 space-y-1">
            <Link
              to="/"
              onClick={closeMobileMenu}
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Home
            </Link>
            <Link
              to="/pages/api"
              onClick={closeMobileMenu}
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Gallery
            </Link>
            <Link
              to="/pages/community"
              onClick={closeMobileMenu}
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              Community
            </Link>
            <Link
              to="/pages/about"
              onClick={closeMobileMenu}
              activeProps={ACTIVE_LINK_PROPS}
              className={`px-3 py-2 text-sm ${BASE_LINK_CLASSES}`}
            >
              About
            </Link>

            <AuthButtons isMobile onNavigate={closeMobileMenu} />
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;