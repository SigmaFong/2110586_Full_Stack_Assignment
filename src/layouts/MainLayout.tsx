import { Link, Outlet, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useState } from "react";
import CartDrawer from "../components/CartDrawer";
import { useAuthStore } from "../store/useAuthStore";

const MainLayout = () => {
  const { darkMode, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const { role, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <nav className="flex justify-between items-center px-6 py-4 shadow-md">
        
        {/* 🔹 Left menu */}
        <div className="flex gap-4 items-center">
          <Link className="hover:text-blue-500 transition" to="/">Home</Link>
          <Link className="hover:text-blue-500 transition" to="/projects">Projects</Link>
          <Link className="hover:text-blue-500 transition" to="/contact">Contact</Link>
          <Link className="hover:text-blue-500 transition" to="/catalog">Catalog</Link>
          <Link
                className="hover:text-blue-500 font-semibold hover:underline"
                to="/dashboard"
              >
                Dashboard
              </Link>

          {/* 👑 Admin-only menu */}
          {role === "admin" && (
            <>
              <Link
                className="text-red-500 font-semibold hover:underline"
                to="/admin"
              >
                Admin
              </Link>
            </>
          )}
        </div>

        {/* 🔹 Right menu */}
        <div className="flex gap-4 items-center">
          <button
            onClick={() => setOpen(true)}
            className="px-4 py-2 rounded-lg bg-green-500 text-white"
          >
            Cart
          </button>

          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>

          {/* 🔓 Logout */}
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="px-4 py-2 rounded bg-gray-500 text-white hover:bg-gray-600 transition"
          >
            Logout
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
