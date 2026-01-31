import { useSession, signIn, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Head from 'next/head';

export default function CartPage() {
  const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);

  useEffect(() => {
    if (session) {
      console.log("Session detected, fetching cart...");
      fetch("/api/cart")
        .then((res) => res.json())
        .then((data) => {
          console.log("Data received from API:", data);
          // If data is an array, set it. If not, set empty array.
          setCartItems(Array.isArray(data) ? data : []);
          setLoadingItems(false);
        })
        .catch((err) => {
          console.error("Cart fetch error:", err);
          setLoadingItems(false);
        });
    }
  }, [session]);

  const subtotal = cartItems.reduce((acc, item) => {
    return acc + (item.product?.price || 0) * (item.quantity || 0);
  }, 0);

  if (status === "loading") return <div className="p-20 text-center">Loading...</div>;

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Head><script src="https://cdn.tailwindcss.com"></script></Head>
        <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl text-center">
          <h1 className="text-3xl font-black mb-6">Member Access</h1>
          <button onClick={() => signIn("github")} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold">
            Continue with GitHub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-20">
      <Head>
        <title>Shoppin Cart</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </Head>
      
      <nav className="bg-white border-b px-6 py-4 mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black text-blue-600">STORE.</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Hi, {session.user.name}</span>
            <button onClick={() => signOut()} className="text-xs font-bold text-red-500">Logout</button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-4xl font-black mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {loadingItems ? (
              <p>Loading items...</p>
            ) : cartItems.length > 0 ? (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm flex items-center gap-6 border">
                    <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden">
                      <img src={item.product?.imageUrl} alt={item.product?.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-bold text-lg">{item.product?.name}</h3>
                      <p className="text-gray-400 text-sm">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-xl">${(item.product?.price || 0) * item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-20 text-center border-2 border-dashed">
                <h2 className="text-2xl font-bold text-gray-400">Your cart is empty</h2>
                <Link href="/" className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg">Start Shopping</Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-xl sticky top-8">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>
              <div className="flex justify-between mb-4">
                <span>Total</span>
                <span className="text-2xl font-black text-blue-600">${subtotal}</span>
              </div>
              <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold">Checkout</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}