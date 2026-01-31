import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import prisma from "../../../lib/prisma";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ message: "Please sign in" });

  const { productId } = req.body;

  try {
    // 1. Get your actual database User ID using your session email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    // 2. Create the connection in the CartItem table
    const cartItem = await prisma.cartItem.create({
      data: {
        userId: user.id,
        productId: productId,
        quantity: 1,
      },
    });

    return res.status(200).json(cartItem);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error adding to cart" });
  }
}