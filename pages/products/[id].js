import prisma from '../../lib/prisma';

export async function getServerSideProps({ params }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  return { props: { product: JSON.parse(JSON.stringify(product)) } };
}

export default function ProductDetail({ product }) {
  if (!product) return <p>Product not found</p>;

  return (
    <div className="container mx-auto p-8 grid md:grid-cols-2 gap-8">
      <img src={product.imageUrl} className="rounded-lg w-full" />
      <div>
        <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
        <p className="text-xl text-gray-700 mb-6">{product.description}</p>
        <p className="text-3xl font-bold text-blue-600 mb-8">${product.price}</p>
        <button className="w-full bg-blue-600 text-white py-4 rounded-xl text-xl">
          Add to Shopping Cart
        </button>
      </div>
    </div>
  );
}