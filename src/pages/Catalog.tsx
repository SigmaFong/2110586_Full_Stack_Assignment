import { useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../data/products";

const Catalog = () => {
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <h1 className="text-3xl font-bold mb-6">Product Catalog</h1>

      {/* Search */}
      <input
        type="text"
        placeholder="Search product..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="
          w-full mb-6 p-3 rounded-lg
          border border-gray-300
          focus:outline-none focus:ring-2 focus:ring-blue-500
          dark:bg-gray-800
        "
      />

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredProducts.length === 0 && (
          <p className="opacity-70">No products found.</p>
        )}

        {filteredProducts.map(product => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="
              block p-6 rounded-xl
              bg-white dark:bg-gray-800
              shadow hover:shadow-lg
              hover:-translate-y-1
              transition
            "
          >
            <h2 className="text-xl font-semibold">{product.name}</h2>
            <p className="opacity-80">฿{product.price.toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Catalog;
