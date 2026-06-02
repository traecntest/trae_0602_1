import { prisma } from "@/lib/prisma";
import { Order, OrderStatus, ShippingAddress, CartItem } from "@/types";
import { generateOrderNo, getAttributeMap } from "@/lib/utils";

export async function createOrder(
  sessionId: string,
  shippingAddress: ShippingAddress,
  cartItems: CartItem[],
  subtotal: number,
  shipping: number,
  total: number
): Promise<Order | null> {
  for (const item of cartItems) {
    const sku = await prisma.sKU.findUnique({
      where: { id: item.skuId },
    });
    if (!sku || sku.stock < item.quantity) {
      return null;
    }
  }

  const orderNo = generateOrderNo();

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNo,
        status: "pending",
        subtotal,
        shipping,
        total,
        shippingAddress: JSON.stringify(shippingAddress),
      },
    });

    for (const item of cartItems) {
      const sku = await tx.sKU.findUnique({
        where: { id: item.skuId },
        include: {
          attributes: true,
          product: {
            include: {
              images: { take: 1, orderBy: { sortOrder: "asc" } },
            },
          },
        },
      });

      if (!sku) continue;

      await tx.orderItem.create({
        data: {
          orderId: createdOrder.id,
          skuId: item.skuId,
          quantity: item.quantity,
          price: item.price,
          productSnapshot: JSON.stringify({
            productName: item.productName,
            productImage: item.productImage,
            skuCode: item.skuCode,
            attributes: item.attributes,
          }),
        },
      });

      await tx.sKU.update({
        where: { id: item.skuId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({
      where: {
        cart: { sessionId },
      },
    });

    return createdOrder;
  });

  return getOrderById(order.id);
}

export async function getOrders(): Promise<Order[]> {
  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          sku: {
            include: {
              attributes: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return orders.map((order) => transformOrder(order));
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          sku: {
            include: {
              attributes: true,
            },
          },
        },
      },
    },
  });

  if (!order) return null;

  return transformOrder(order);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order | null> {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      items: {
        include: {
          sku: {
            include: {
              attributes: true,
            },
          },
        },
      },
    },
  });

  return transformOrder(order);
}

export async function processPayment(orderId: string): Promise<boolean> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order || order.status !== "pending") {
    return false;
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "paid" },
  });

  return true;
}

export async function requestReturn(orderId: string): Promise<boolean> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order || order.status !== "completed") {
    return false;
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: "returned" },
    });

    const orderItems = await tx.orderItem.findMany({
      where: { orderId },
    });

    for (const item of orderItems) {
      await tx.sKU.update({
        where: { id: item.skuId },
        data: { stock: { increment: item.quantity } },
      });
    }
  });

  return true;
}

function transformOrder(order: any): Order {
  return {
    id: order.id,
    orderNo: order.orderNo,
    status: order.status as OrderStatus,
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    total: Number(order.total),
    shippingAddress: JSON.parse(order.shippingAddress),
    items: order.items.map((item: any) => {
      const snapshot = JSON.parse(item.productSnapshot);
      return {
        id: item.id,
        skuId: item.skuId,
        productName: snapshot.productName,
        productImage: snapshot.productImage,
        skuCode: snapshot.skuCode,
        price: Number(item.price),
        quantity: item.quantity,
        attributes: snapshot.attributes,
      };
    }),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}
