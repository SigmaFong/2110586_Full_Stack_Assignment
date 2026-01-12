import { Link } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const MainLayout = () => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <nav className="flex justify-between items-center px-6 py-4 shadow-md">
        <div className="flex gap-4">
          <Link className="hover:text-blue-500 transition" to="/">Home</Link>
          <Link className="hover:text-blue-500 transition" to="/projects">Projects</Link>
          <Link className="hover:text-blue-500 transition" to="/contact">Contact</Link>
          <Link className="hover:text-blue-500 transition" to="/catalog">Catalog</Link>
        </div>

        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600 transition"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

      </nav>

      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;