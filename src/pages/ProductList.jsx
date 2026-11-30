import { useFetch } from "../hooks/useFetch";
import { fetchProducts } from "../api/productsApi";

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
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </div>
  );
}