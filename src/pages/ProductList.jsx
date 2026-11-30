import { useFetch } from "../hooks/useFetch";
import { fetchProducts } from "../api/productsApi";
import ProductCard from "../components/ProductCard";

export default function ProductList() {
  const { loading, error, data: products } = useFetch(
    (signal) => fetchProducts(signal),
    []
  );

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="error">Error: {error.message}</p>;

  return (
    <div>
      <h1>Products</h1>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}