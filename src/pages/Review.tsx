import { useNavigate } from "react-router-dom";
import { useFormStore } from "../store/useFormStore";

const Review = () => {
  const navigate = useNavigate();
  const { data } = useFormStore();

  const handleSubmit = () => {
    console.log("Submitted data:", data);

    navigate("/");
  };

  return (
    <>
      <h2 className="text-xl font-bold mb-4">Review</h2>

      <ul className="space-y-2">
        <li><b>Name:</b> {data.name}</li>
        <li><b>Email:</b> {data.email}</li>
      </ul>

      <button
        onClick={handleSubmit}
        className="
          mt-6 w-full py-2 rounded
          bg-green-500 text-white
          hover:bg-green-600 transition
        "
      >
        Submit
      </button>
    </>
  );
};

export default Review;