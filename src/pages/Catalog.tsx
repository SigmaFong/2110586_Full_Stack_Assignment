import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";

const Catalog = () => {
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <h1 className="text-3xl font-bold mb-6">
        Product Catalog
      </h1>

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

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredProducts.length === 0 && (
          <p className="opacity-70">
            No products found.
          </p>
        )}

        {filteredProducts.map(product => (
          <ProductCard
            key={product.id}
            id={product.id}
            name={product.name}
            price={product.price}
          />
        ))}
      </div>
    </section>
  );
};

export default Catalog;