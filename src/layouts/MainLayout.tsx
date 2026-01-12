import { Link } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useState } from "react";
import CartDrawer from "../components/CartDrawer";

const MainLayout = () => {
  const { darkMode, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <nav className="flex justify-between items-center px-6 py-4 shadow-md">
        <div className="flex gap-4">
          <Link className="hover:text-blue-500 transition" to="/">Home</Link>
          <Link className="hover:text-blue-500 transition" to="/projects">Projects</Link>
          <Link className="hover:text-blue-500 transition" to="/contact">Contact</Link>
          <Link className="hover:text-blue-500 transition" to="/catalog">Catalog</Link>
        </div>
        <div className="flex gap-4">
        <button
          onClick={() => setOpen(true)}
          className="
            top-4 right-4 z-50
            px-4 py-2 rounded-lg
            bg-green-500 text-white
          "
        >
          Cart
        </button>
        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
        </div>

      </nav>

      <main className="p-6">
        <Outlet />
      </main>

      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default MainLayout;