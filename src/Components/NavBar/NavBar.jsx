import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { House, Bell, CircleUserRound, Settings, LogOut, Sun, Moon } from "lucide-react";
import { useTheme } from "../Context/ThemeContext";
import logoImage from "../../assets/looogo.png";
import { UserContext } from "../../Components/Context/use.context";
import ThemeToggle from "../ThemeToggle/ThemeToggle";

export default function NavBar() {
  const { theme, toggleTheme } = useTheme();
  const { setToken, userInfo, unreadNotificationCount } =
    useContext(UserContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  function logOut() {
    setToken(null);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userInfo");
    navigate("/login");
  }
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="z-100 fixed top-0 left-0 right-0 h-16 lg:h-18 flex items-center justify-between px-3 sm:px-4 lg:px-6 border-b border-[#16161a]/8 dark:border-[#262626] bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md shadow-xs dark:shadow-none transition-colors duration-150">
        {/* Logo */}
        <Link
          to={"/"}
          className="flex items-center space-x-2.5 sm:space-x-3 shrink-0"
          onClick={() => {
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}>
          <img
            loading="lazy"
            src={logoImage}
            alt="logo image"
            className="object-contain w-8 lg:w-10 dark:brightness-0 dark:invert transition-all duration-150"
          />
          <h1 className="hidden sm:block text-[19px] lg:text-2xl font-semibold whitespace-nowrap text-[#16161a] dark:text-[#f5f5f5]">
            Social App
          </h1>
        </Link>

        {/* Home + Notifications + Settings — grouped as primary nav */}
        <ul className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-3 md:gap-5">
          <li className="relative group">
            <NavLink
              aria-label="Home"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              to={"/"}
              end
              className={({ isActive }) =>
                `flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-150 ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "text-[#6b6c72] dark:text-[#a1a1aa] hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-0.75 rounded-t bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <House size={21} className="shrink-0" />
                </>
              )}
            </NavLink>
            <span className="toolTip">Home</span>
          </li>

          <li className="relative group">
            <NavLink
              aria-label={
                unreadNotificationCount > 0
                  ? `Notifications, ${unreadNotificationCount} unread`
                  : "Notifications"
              }
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              to={"/notifications"}
              className={({ isActive }) =>
                `flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-150 ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "text-[#6b6c72] dark:text-[#a1a1aa] hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-0.75 rounded-t bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <span className="relative inline-flex">
                    <Bell size={21} className="shrink-0" />
                    {unreadNotificationCount > 0 && (
                      <span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-[#ef4444] px-1 text-center text-[9px] font-semibold leading-4 text-white shadow-xs">
                        {unreadNotificationCount > 99
                          ? "99+"
                          : unreadNotificationCount}
                      </span>
                    )}
                  </span>
                </>
              )}
            </NavLink>
            <span className="toolTip">Notifications</span>
          </li>

          <li className="relative group">
            <NavLink
              aria-label="Settings"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              to={"/settings"}
              className={({ isActive }) =>
                `flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-150 ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "text-[#6b6c72] dark:text-[#a1a1aa] hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4 h-0.75 rounded-t bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <Settings size={21} className="shrink-0" />
                </>
              )}
            </NavLink>
            <span className="toolTip">Settings</span>
          </li>
        </ul>

        {/* Right side: Theme Toggle + Account Avatar Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="togleMode">
            <ThemeToggle />
          </div>

          {/* Account: avatar trigger + flyout menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-label="Account menu"
              className={`flex items-center justify-center rounded-full transition-all duration-150 cursor-pointer ${
                menuOpen
                  ? "ring-2 ring-[#3b82f6]"
                  : "hover:ring-2 hover:ring-[#16161a]/20 dark:hover:ring-white/20"
              }`}>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34] flex items-center justify-center text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] shrink-0 overflow-hidden">
                <img
                  loading="lazy"
                  src={
                    userInfo?.photo ||
                    "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                  }
                  alt={
                    userInfo?.name
                      ? `${userInfo.name}'s profile image`
                      : "Profile image"
                  }
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
            {!menuOpen && <span className="toolTip">Account</span>}

            {/* Flyout menu — opens below the avatar */}
            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[#16161a]/10 dark:border-[#27272a] bg-white dark:bg-[#161618] shadow-[0_4px_20px_rgba(0,0,0,0.15)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-150 z-50">
                {/* User summary */}
                <Link to={`/my-profile`}>
                  <div
                    className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-[#262626] hover:bg-[#fafaf9] dark:hover:bg-[#1c1c20] transition-colors duration-150"
                    onClick={() => setMenuOpen(false)}>
                    <div className="w-9 h-9 rounded-full bg-[#eeeeec] dark:bg-[#222226] border border-[#16161a]/10 dark:border-[#333338] flex items-center justify-center text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] shrink-0 overflow-hidden">
                      <img
                        loading="lazy"
                        src={
                          userInfo?.photo ||
                          "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                        }
                        alt={
                          userInfo?.name
                            ? `${userInfo.name}'s profile image`
                            : "Profile image"
                        }
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#16161a] dark:text-[#f5f5f5] truncate">
                        {userInfo?.name || "Your account"}
                      </p>
                      <p className="text-xs text-[#9a9ba1] dark:text-[#71717a] truncate">
                        {userInfo?.username ? `@${userInfo.username}` : ""}
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Menu items */}
                <div className="py-1.5">
                  <Link
                    to={"/my-profile"}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#16161a] dark:text-[#f5f5f5] hover:bg-[#f2f2f1] dark:hover:bg-[#222226] transition-colors duration-150">
                    <CircleUserRound size={18} className="text-[#6b6c72] dark:text-[#a1a1aa]" />
                    Profile
                  </Link>
                  <Link
                    to={"/settings"}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#16161a] dark:text-[#f5f5f5] hover:bg-[#f2f2f1] dark:hover:bg-[#222226] transition-colors duration-150">
                    <Settings size={18} className="text-[#6b6c72] dark:text-[#a1a1aa]" />
                    Settings
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleTheme()}
                    className="cursor-pointer flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-[#16161a] dark:text-[#f5f5f5] hover:bg-[#f2f2f1] dark:hover:bg-[#222226] transition-colors duration-150">
                    <div className="flex items-center gap-3">
                      {theme === "dark" ? (
                        <Sun size={18} className="text-[#f59e0b]" />
                      ) : (
                        <Moon size={18} className="text-[#6b6c72]" />
                      )}
                      <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#85858e] dark:text-[#71717a] capitalize">
                      {theme}
                    </span>
                  </button>
                </div>

                {/* Logout — visually separated */}
                <div className="border-t border-gray-100 dark:border-[#262626] py-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logOut();
                    }}
                    className="cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#c0393f] dark:text-[#f87171] hover:bg-[#fbecec] dark:hover:bg-[#281416] transition-colors duration-150">
                    <LogOut size={18} className="shrink-0" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Spacer so fixed header doesn't overlap page content */}
      <div className="h-16 lg:h-18" aria-hidden="true" />
    </>
  );
}
