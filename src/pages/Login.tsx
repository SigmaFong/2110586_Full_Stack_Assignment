import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const Login = () => {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);

  return (
    <div className="max-w-md mx-auto mt-20 space-y-4">
      <h1 className="text-2xl font-bold">Login</h1>

      <button
        onClick={() => {
          login("user");
          navigate("/dashboard");
        }}
        className="w-full py-2 bg-blue-500 text-white rounded"
      >
        Login as User
      </button>

      <button
        onClick={() => {
          login("admin");
          navigate("/dashboard");
        }}
        className="w-full py-2 bg-red-500 text-white rounded"
      >
        Login as Admin
      </button>
    </div>
  );
};

export default Login;
