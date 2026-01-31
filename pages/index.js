import { useState } from 'react';
import { useRouter } from 'next/router';
import prisma from '../lib/prisma';
import ProductCard from '../components/ProductCard';

export async function getServerSideProps({ query }) {
  const page = parseInt(query.page) || 1;
  const search = query.search || '';
  const limit = 6; 
  const skip = (page - 1) * limit;

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      },
      take: limit,
      skip: skip,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({
      where: {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }, // This was the missing brace!
    }),
  ]);
  const handleAddToCart = async (productId) => {
  try {
    const response = await fetch('/api/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 }),
    });

    if (response.ok) {
      alert("Added to cart!");
    } else {
      const error = await response.json();
      alert(error.message || "Failed to add item");
    }
  } catch (err) {
    console.error("Cart error:", err);
  }
};

  return {
    props: {
      products: JSON.parse(JSON.stringify(products)),
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

export default function Home({ products, totalCount, currentPage, totalPages }) {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    router.push(`/?search=${searchTerm}`);
  };

  const handlePageChange = (newPage) => {
    const currentSearch = router.query.search || '';
    router.push(`/?search=${currentSearch}&page=${newPage}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <header className="bg-white shadow-sm py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center mb-6">Explore Our Collection</h1>
          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
            <input
              type="text"
              placeholder="Search for products..."
              className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button 
              type="submit" 
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Search
            </button>
          </form>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Results Info */}
        <p className="mb-6 text-gray-600">
          Showing {products.length} of {totalCount} products
        </p>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold text-gray-400">No products found.</h2>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="px-4 py-2 border rounded bg-white disabled:opacity-50 hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="font-medium text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="px-4 py-2 border rounded bg-white disabled:opacity-50 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}