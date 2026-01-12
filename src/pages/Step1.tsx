import { useNavigate } from "react-router-dom";
import { useFormStore } from "../store/useFormStore";

const Step1 = () => {
  const navigate = useNavigate();

  const data = useFormStore(state => state.data);
  const setField = useFormStore(state => state.setField);
  const nextStep = useFormStore(state => state.nextStep);

  const isValid = data.name.trim().length > 0;

  const handleNext = () => {
    if (!isValid) return;
    nextStep();
    navigate("/form/step2");
  };

  return (
    <>
      <h2 className="text-xl font-bold mb-4">
        Step 1: Personal Info
      </h2>

      <input
        className="w-full p-2 border rounded mb-2"
        placeholder="Name"
        value={data.name}
        onChange={e => setField("name", e.target.value)}
      />

      {!isValid && (
        <p className="text-red-500 text-sm mb-2">
          Please enter your name
        </p>
      )}

      <button
        onClick={handleNext}
        disabled={!isValid}
        className="
          w-full py-2 rounded
          bg-blue-500 text-white
          disabled:bg-gray-300
        "
      >
        Next
      </button>
    </>
  );
};

export default Step1;