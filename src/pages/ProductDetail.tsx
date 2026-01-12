import { useParams, useNavigate } from "react-router-dom";
import { products } from "../data/products";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const product = products.find(p => p.id === Number(id));

  if (!product) {
    return (
      <div className="text-center mt-24">
        <h1 className="text-3xl font-bold mb-4 text-red-500">
          Product Not Found
        </h1>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">
        {product.name}
      </h1>
      <p className="text-xl mb-6">
        Price: ฿{product.price.toLocaleString()}
      </p>

      <button
        onClick={() => navigate(-1)}
        className="
          px-4 py-2 rounded-lg
          bg-gray-700 text-white
          hover:bg-gray-800
          transition
        "
      >
        ← Back
      </button>
    </div>
  );
};

export default ProductDetail;
