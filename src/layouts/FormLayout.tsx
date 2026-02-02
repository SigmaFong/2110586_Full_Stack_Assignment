import { Outlet } from "react-router-dom";
import { useFormStore } from "../store/useFormStore";

const TOTAL_STEPS = 3;

const FormLayout = () => {
  const step = useFormStore(state => state.step);
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="max-w-xl mx-auto mt-10">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="h-2 bg-gray-200 rounded">
          <div
            className="h-2 bg-blue-500 rounded transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm mt-2 text-center">
          Step {step} of {TOTAL_STEPS}
        </p>
      </div>

      {/* Content */}
      <div className="p-6 bg-white rounded-xl shadow">
        <Outlet />
      </div>
    </div>
  );
};

export default FormLayout;
