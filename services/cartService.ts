import { prisma } from "@/lib/prisma";
import { Cart, CartItem } from "@/types";
import { getAttributeMap, calculateShipping } from "@/lib/utils";

export async function getCart(sessionId: string): Promise<Cart> {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
    include: {
      items: {
        include: {
          sku: {
            include: {
              attributes: true,
              product: {
                include: {
                  images: { take: 1, orderBy: { sortOrder: "asc" } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) {
    return { items: [], subtotal: 0, shipping: 0, total: 0 };
  }

  const items: CartItem[] = cart.items.map((item) => ({
    skuId: item.skuId,
    productId: item.sku.product.id,
    productName: item.sku.product.name,
    productImage: item.sku.product.images[0]?.url || "",
    skuCode: item.sku.skuCode,
    price: Number(item.sku.price),
    quantity: item.quantity,
    attributes: getAttributeMap(item.sku.attributes),
  }));

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;

  return { items, subtotal, shipping, total };
}

export async function getCartItems(sessionId: string): Promise<CartItem[]> {
  const cart = await getCart(sessionId);
  return cart.items;
}

export async function addToCart(
  sessionId: string,
  skuId: string,
  quantity: number
): Promise<boolean> {
  const sku = await prisma.sKU.findUnique({
    where: { id: skuId },
  });

  if (!sku || sku.stock < quantity) {
    return false;
  }

  let cart = await prisma.cart.findUnique({
    where: { sessionId },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { sessionId },
    });
  }

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      cartId_skuId: {
        cartId: cart.id,
        skuId,
      },
    },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: { increment: quantity } },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        skuId,
        quantity,
      },
    });
  }

  return true;
}

export async function updateCartItemQuantity(
  sessionId: string,
  skuId: string,
  quantity: number
): Promise<boolean> {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
  });

  if (!cart) return false;

  const cartItem = await prisma.cartItem.findUnique({
    where: {
      cartId_skuId: {
        cartId: cart.id,
        skuId,
      },
    },
    include: { sku: true },
  });

  if (!cartItem) return false;

  if (cartItem.sku.stock < quantity) {
    return false;
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({
      where: { id: cartItem.id },
    });
  } else {
    await prisma.cartItem.update({
      where: { id: cartItem.id },
      data: { quantity },
    });
  }

  return true;
}

export async function removeFromCart(
  sessionId: string,
  skuId: string
): Promise<boolean> {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
  });

  if (!cart) return false;

  const cartItem = await prisma.cartItem.findUnique({
    where: {
      cartId_skuId: {
        cartId: cart.id,
        skuId,
      },
    },
  });

  if (!cartItem) return false;

  await prisma.cartItem.delete({
    where: { id: cartItem.id },
  });

  return true;
}

export async function clearCart(sessionId: string): Promise<void> {
  const cart = await prisma.cart.findUnique({
    where: { sessionId },
  });

  if (cart) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });
  }
}
