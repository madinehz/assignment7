import { useParams } from "react-router";
import { useFetch } from "../hooks/useFetch";
import { fetchProduct } from "../api/productsApi";

export default function ProductDetail() {
  const { id } = useParams();
  const { loading, error, data: product } = useFetch(
    (signal) => fetchProduct(id, signal),
    [id]
  );

  if (loading) return <p>Loading product...</p>;
  if (error) return <p className="error">{error.message}</p>;

  return (
    <div className="product-detail">
      <img src={product.thumbnail} alt={product.title} />
      <h1>{product.title}</h1>
      <p>{product.description}</p>
      <p>
        <strong>Price:</strong> ${product.price}
      </p>
      <p>
        <strong>Category:</strong> {product.category}
      </p>
    </div>
  );
}