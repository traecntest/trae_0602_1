import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

const productImages: Record<string, string[]> = {
  "classic-cotton-tee": [
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20cotton%20t-shirt%20product%20photography%20on%20plain%20background&image_size=square_hd",
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20tshirt%20back%20view%20product%20photo&image_size=square_hd",
  ],
  "slim-fit-jeans": [
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20slim%20fit%20jeans%20product%20photography&image_size=square_hd",
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jeans%20detail%20stitching%20close%20up%20product%20photo&image_size=square_hd",
  ],
  "leather-handbag": [
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=brown%20leather%20handbag%20luxury%20product%20photography&image_size=square_hd",
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leather%20bag%20interior%20detail%20product%20photo&image_size=square_hd",
  ],
  "casual-sneakers": [
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20casual%20sneakers%20product%20photography&image_size=square_hd",
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sneakers%20sole%20detail%20product%20photo&image_size=square_hd",
  ],
};

const productsData: Prisma.ProductCreateInput[] = [
  {
    name: "经典棉质T恤",
    slug: "classic-cotton-tee",
    description: "采用100%精梳棉制成，舒适透气，四季皆宜。柔软亲肤的面料带来极致穿着体验，简约设计易于搭配。",
    basePrice: new Prisma.Decimal(129.0),
    images: {
      create: productImages["classic-cotton-tee"].map((url, i) => ({
        url,
        sortOrder: i,
      })),
    },
    skus: {
      create: [
        {
          skuCode: "TEE-WHT-S",
          price: new Prisma.Decimal(129.0),
          stock: 50,
          attributes: {
            create: [
              { name: "size", value: "S" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "TEE-WHT-M",
          price: new Prisma.Decimal(129.0),
          stock: 45,
          attributes: {
            create: [
              { name: "size", value: "M" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "TEE-WHT-L",
          price: new Prisma.Decimal(129.0),
          stock: 30,
          attributes: {
            create: [
              { name: "size", value: "L" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "TEE-BLK-S",
          price: new Prisma.Decimal(129.0),
          stock: 40,
          attributes: {
            create: [
              { name: "size", value: "S" },
              { name: "color", value: "黑色" },
            ],
          },
        },
        {
          skuCode: "TEE-BLK-M",
          price: new Prisma.Decimal(129.0),
          stock: 35,
          attributes: {
            create: [
              { name: "size", value: "M" },
              { name: "color", value: "黑色" },
            ],
          },
        },
        {
          skuCode: "TEE-BLK-L",
          price: new Prisma.Decimal(129.0),
          stock: 25,
          attributes: {
            create: [
              { name: "size", value: "L" },
              { name: "color", value: "黑色" },
            ],
          },
        },
      ],
    },
  },
  {
    name: "修身牛仔裤",
    slug: "slim-fit-jeans",
    description: "经典修身版型，弹力面料，舒适有型。采用高品质丹宁布料，经过特殊水洗工艺，呈现自然复古质感。",
    basePrice: new Prisma.Decimal(299.0),
    images: {
      create: productImages["slim-fit-jeans"].map((url, i) => ({
        url,
        sortOrder: i,
      })),
    },
    skus: {
      create: [
        {
          skuCode: "JEAN-BLU-28",
          price: new Prisma.Decimal(299.0),
          stock: 20,
          attributes: {
            create: [
              { name: "size", value: "28" },
              { name: "color", value: "蓝色" },
            ],
          },
        },
        {
          skuCode: "JEAN-BLU-30",
          price: new Prisma.Decimal(299.0),
          stock: 25,
          attributes: {
            create: [
              { name: "size", value: "30" },
              { name: "color", value: "蓝色" },
            ],
          },
        },
        {
          skuCode: "JEAN-BLU-32",
          price: new Prisma.Decimal(299.0),
          stock: 15,
          attributes: {
            create: [
              { name: "size", value: "32" },
              { name: "color", value: "蓝色" },
            ],
          },
        },
      ],
    },
  },
  {
    name: "真皮手提包",
    slug: "leather-handbag",
    description: "头层牛皮制作，简约设计，大容量空间。精致的手工缝线，搭配可调节肩带，商务休闲两相宜。",
    basePrice: new Prisma.Decimal(599.0),
    images: {
      create: productImages["leather-handbag"].map((url, i) => ({
        url,
        sortOrder: i,
      })),
    },
    skus: {
      create: [
        {
          skuCode: "BAG-BRN",
          price: new Prisma.Decimal(599.0),
          stock: 10,
          attributes: {
            create: [{ name: "color", value: "棕色" }],
          },
        },
        {
          skuCode: "BAG-BLK",
          price: new Prisma.Decimal(599.0),
          stock: 12,
          attributes: {
            create: [{ name: "color", value: "黑色" }],
          },
        },
      ],
    },
  },
  {
    name: "休闲运动鞋",
    slug: "casual-sneakers",
    description: "轻量透气网面，缓震鞋底，适合日常穿着。人体工学设计，长时间行走也不会感到疲惫。",
    basePrice: new Prisma.Decimal(359.0),
    images: {
      create: productImages["casual-sneakers"].map((url, i) => ({
        url,
        sortOrder: i,
      })),
    },
    skus: {
      create: [
        {
          skuCode: "SHOE-WHT-40",
          price: new Prisma.Decimal(359.0),
          stock: 18,
          attributes: {
            create: [
              { name: "size", value: "40" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "SHOE-WHT-41",
          price: new Prisma.Decimal(359.0),
          stock: 22,
          attributes: {
            create: [
              { name: "size", value: "41" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "SHOE-WHT-42",
          price: new Prisma.Decimal(359.0),
          stock: 16,
          attributes: {
            create: [
              { name: "size", value: "42" },
              { name: "color", value: "白色" },
            ],
          },
        },
        {
          skuCode: "SHOE-WHT-43",
          price: new Prisma.Decimal(359.0),
          stock: 8,
          attributes: {
            create: [
              { name: "size", value: "43" },
              { name: "color", value: "白色" },
            ],
          },
        },
      ],
    },
  },
];

const cmsPagesData: Prisma.CmsPageCreateInput[] = [
  {
    slug: "home",
    title: "首页",
    content: JSON.stringify({
      hero: {
        title: "发现美好生活",
        subtitle: "精选品质商品，为您的生活添彩",
        ctaText: "立即选购",
      },
      featuredTitle: "精选商品",
    }),
  },
  {
    slug: "about",
    title: "关于我们",
    content: JSON.stringify({
      title: "关于我们",
      content:
        "我们致力于为客户提供优质的商品和卓越的购物体验。每一件商品都经过严格筛选，确保品质与价值并存。",
      mission: "让每一次购物都充满惊喜",
      team: ["产品团队", "技术团队", "客服团队"],
      contact: {
        email: "contact@example.com",
        phone: "400-888-8888",
        address: "北京市朝阳区建国路88号",
      },
    }),
  },
];

async function main() {
  console.log("开始播种数据...");

  for (const product of productsData) {
    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
    });
    if (!existing) {
      await prisma.product.create({ data: product });
      console.log(`已创建商品: ${product.name}`);
    } else {
      console.log(`商品已存在，跳过: ${product.name}`);
    }
  }

  for (const page of cmsPagesData) {
    const existing = await prisma.cmsPage.findUnique({
      where: { slug: page.slug },
    });
    if (!existing) {
      await prisma.cmsPage.create({ data: page });
      console.log(`已创建CMS页面: ${page.title}`);
    } else {
      console.log(`CMS页面已存在，跳过: ${page.title}`);
    }
  }

  console.log("数据播种完成!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
