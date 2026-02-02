import { Link } from "react-router-dom";
import { useCartStore } from "../store/useCartStore";

type ProductCardProps = {
  id: number;
  name: string;
  price: number;
};

const ProductCard = ({ id, name, price }: ProductCardProps) => {
  const addToCart = useCartStore(state => state.addToCart);

  // 🔹 ดึง quantity ของสินค้านี้จาก cart
  const quantity = useCartStore(
    state => state.items.find(item => item.id === id)?.quantity ?? 0
  );

  return (
    <div
      className="
        relative p-6 rounded-xl
        bg-white dark:bg-gray-800
        shadow
        hover:shadow-lg
        hover:-translate-y-1
        transition
      "
    >
      {/* Badge แสดงจำนวน */}
      {quantity > 0 && (
        <span
          className="
            absolute top-3 right-3
            px-2 py-1 text-xs font-bold
            rounded-full
            bg-red-500 text-white
          "
        >
          {quantity}
        </span>
      )}

      <Link to={`/product/${id}`}>
        <h2 className="text-xl font-semibold mb-1 hover:text-blue-500 transition">
          {name}
        </h2>
      </Link>

      <p className="opacity-80 mb-4">
        ฿{price.toLocaleString()}
      </p>

      <button
        onClick={() => addToCart({ id, name, price })}
        className="
          w-full px-4 py-2 rounded-lg
          bg-blue-500 text-white
          hover:bg-blue-600
          transition
        "
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;
