import { Outlet } from "react-router";
import NavBar from "../NavBar/NavBar";
import Footer from "../Footer/Footer";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfc] dark:bg-[#0a0a0a] text-[#16161a] dark:text-[#f5f5f5] transition-colors duration-150">
      <NavBar />
      <main className="flex-1 w-full max-w-7xl mx-auto">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
