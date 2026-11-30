import { useSearchParams } from "react-router";
import { useFetch } from "../hooks/useFetch";
import { fetchProducts } from "../api/productsApi";
import ProductCard from "../components/ProductCard";

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, error, data: products } = useFetch(
    (signal) => fetchProducts(signal),
    []
  );

  const query = searchParams.get("q") ?? "";

  function updateParam(name, value) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) {
          next.set(name, value);
        } else {
          next.delete(name);
        }
        return next;
      },
      { replace: true }
    );
  }

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="error">Error: {error.message}</p>;

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <h1>Products</h1>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by title..."
          value={query}
          onChange={(e) => updateParam("q", e.target.value)}
        />
      </div>

      <div className="product-grid">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}