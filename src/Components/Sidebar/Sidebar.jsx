import { Link, NavLink } from "react-router";
import logoImage from "../../assets/looogo.png";
import { Bell, CircleUserRound, House, LogOut, Settings } from "lucide-react";
import { useContext } from "react";
import { UserContext } from "../Context/use.context";

export default function Sidebar() {
  const { setToken, setUserInfo, userInfo, unreadNotificationCount } =
    useContext(UserContext);

  function logOut() {
    setToken(null);
    localStorage.removeItem("token");
    setUserInfo(null);
    localStorage.removeItem("userInfo");
  }
  return (
    <aside className="shrink-0 fixed flex flex-col justify-between top-0 left-0 bottom-0 w-19 lg:w-64 max-h-screen p-4 shadow-lg bg-white dark:bg-[#121212] border-r border-gray-200 dark:border-[#262626] transition-[width] duration-200">
      <div className="flex flex-col space-y-8 font-medium">
        {/* Logo */}
        <div className="logo flex items-center justify-center lg:justify-start space-x-0 lg:space-x-3 border-b pb-6 border-gray-200 dark:border-[#262626]">
          <Link to={"/"}>
            <img loading="lazy"
              src={logoImage}
              alt="logo image"
              className="object-contain w-9 lg:w-14 dark:brightness-0 dark:invert transition-all duration-150"
            />
          </Link>
          <h1 className="hidden lg:block text-[22px] font-semibold whitespace-nowrap text-[#16161a] dark:text-[#f5f5f5]">
            Social App
          </h1>
        </div>

        {/* Nav */}
        <ul className="flex flex-col space-y-1 text-[#6b6c72] dark:text-[#a1a1aa] text-[15px]">
          <li className="relative group">
            <NavLink
              to={"/"}
              className={({ isActive }) =>
                ` linkStyle ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-4 top-1/2 -translate-y-1/2 w-0.75 h-4.5 rounded-r bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <House size={20} className="shrink-0" />
                  <span className="hidden lg:inline">Home</span>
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
              to={"/notifications"}
              className={({ isActive }) =>
                ` linkStyle ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-4 top-1/2 -translate-y-1/2 w-0.75 h-4.5 rounded-r bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <span className="relative inline-flex">
                    <Bell size={20} className="shrink-0" />
                    {unreadNotificationCount > 0 && (
                      <span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-[#ef4444] px-1 text-center text-[9px] font-semibold leading-4 text-white">
                        {unreadNotificationCount > 99
                          ? "99+"
                          : unreadNotificationCount}
                      </span>
                    )}
                  </span>
                  <span className="hidden lg:inline">Notifications</span>
                </>
              )}
            </NavLink>
            <span className="toolTip">Notifications</span>
          </li>

          <li className="relative group">
            <NavLink
              to={"/my-profile"}
              className={({ isActive }) =>
                ` linkStyle ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-4 top-1/2 -translate-y-1/2 w-0.75 h-4.5 rounded-r bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <CircleUserRound size={20} className="shrink-0" />
                  <span className="hidden lg:inline">Profile</span>
                </>
              )}
            </NavLink>
            <span className="toolTip">Profile</span>
          </li>

          <li className="relative group">
            <NavLink
              to={"/settings"}
              className={({ isActive }) =>
                ` linkStyle ${
                  isActive
                    ? "text-[#16161a] dark:text-[#f5f5f5] bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34]"
                    : "hover:bg-[#f2f2f1] dark:hover:bg-[#1a1a1e] hover:text-[#16161a] dark:hover:text-[#f5f5f5]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute -left-4 top-1/2 -translate-y-1/2 w-0.75 h-4.5 rounded-r bg-[#16161a] dark:bg-[#3b82f6]" />
                  )}
                  <Settings size={20} className="shrink-0" />
                  <span className="hidden lg:inline">Settings</span>
                </>
              )}
            </NavLink>
            <span className="toolTip">Settings</span>
          </li>
        </ul>
      </div>

      {/* Footer: avatar + logout */}
      <div className="flex flex-col space-y-3 border-t border-gray-200 dark:border-[#262626] pt-4">
        <NavLink to={"/my-profile"} className="flex items-center justify-center lg:justify-start space-x-0 lg:space-x-3 px-0 lg:px-2 py-1">
          <div className="w-8 h-8 rounded-full bg-[#eeeeec] dark:bg-[#1e1e22] border border-[#16161a]/10 dark:border-[#2e2e34] flex items-center justify-center text-xs font-semibold text-[#16161a] dark:text-[#f5f5f5] shrink-0 overflow-hidden">
            <img loading="lazy" src={userInfo?.photo} alt={userInfo?.name} className="w-full h-full object-cover" />
          </div>
          <div className="hidden lg:block leading-tight overflow-hidden">
            <p className="text-sm font-semibold text-[#16161a] dark:text-[#f5f5f5] truncate">
              {userInfo?.name}
            </p>
            <p className="text-xs text-[#9a9ba1] dark:text-[#71717a] truncate">@{userInfo?.username}</p>
          </div>
        </NavLink>

        <div className="relative group">
          <button
            className="logoutBtn cursor-pointer flex items-center justify-center lg:justify-start space-x-0 lg:space-x-4 w-full px-3 lg:px-4 py-3 lg:py-2 rounded-[10px] transition-colors duration-150"
            onClick={logOut}>
            <LogOut size={20} className="shrink-0" />
            <span className="hidden lg:inline">Logout</span>
          </button>
          <span className="toolTip">Log out</span>
        </div>
      </div>
    </aside>
  );
}
