import { signIn, useSession } from "next-auth/react";

export default function ProductCard({ product }) {
  const { data: session } = useSession();

  const addToCart = async () => {
    if (!session) return signIn('github');

    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id }),
    });

    if (res.ok) {
      alert("Added to cart!");
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-md border">
      <img src={product.imageUrl} className="w-full h-48 object-cover rounded-lg" />
      <h3 className="mt-4 font-bold text-lg">{product.name}</h3>
      <p className="text-gray-600">${product.price}</p>
      <button 
        onClick={addToCart}
        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700"
      >
        Add to Cart
      </button>
    </div>
  );
}