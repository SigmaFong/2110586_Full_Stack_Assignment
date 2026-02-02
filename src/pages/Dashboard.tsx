import { useSearchParams, Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const Dashboard = () => {
  const { role, logout } = useAuthStore();
  const [params, setParams] = useSearchParams();

  const status = params.get("status") || "all";

  const setStatus = (value: string) => {
    setParams({ status: value });
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Filter */}
      <div className="flex gap-2">
        {["all", "pending", "done"].map(s => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`
              px-3 py-1 rounded
              ${status === s ? "bg-blue-500 text-white" : "border"}
            `}
          >
            {s}
          </button>
        ))}
      </div>

      <p>Current filter: <b>{status}</b></p>

      {/* Conditional UI */}
      {role === "admin" && (
        <Link
          to="/admin"
          className="inline-block px-4 py-2 bg-red-500 text-white rounded"
        >
          Admin Settings
        </Link>
      )}

      <button
        onClick={logout}
        className="block mt-4 text-sm underline"
      >
        Logout
      </button>
    </div>
  );
};

export default Dashboard;
