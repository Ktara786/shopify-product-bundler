import db from "../db.server";

type ProductData = {
  productId: string;
  productTitle: string;
  variantId: string;
  variantTitle: string;
  quantity: string | number;
  imageUrl: string;
  price: number;
};

type BundleData = {
  title: string;
  description: string;
  discountType: string;
  discountValue: string | number;
  products: ProductData[];
  isActive?: boolean;
};

export async function getBundles(shop: string) {
  return db.bundle.findMany({
    where: { shop },
    include: { products: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBundle(id: string, shop: string) {
  return db.bundle.findFirst({
    where: { id, shop },
    include: { products: true },
  });
}

export async function createBundle(shop: string, data: BundleData) {
  const { title, description, discountType, discountValue, products } = data;

  return db.bundle.create({
    data: {
      shop,
      title,
      description,
      discountType,
      discountValue: parseFloat(typeof discountValue === "number" ? discountValue.toString() : discountValue),
      products: {
        create: products.map((p: ProductData) => ({
          productId: p.productId,
          productTitle: p.productTitle,
          variantId: p.variantId,
          variantTitle: p.variantTitle,
          quantity: parseInt(typeof p.quantity === "number" ? p.quantity.toString() : p.quantity),
          imageUrl: p.imageUrl,
          price: p.price,
        })),
      },
    },
    include: { products: true },
  });
}

export async function updateBundle(id: string, shop: string, data: BundleData) {
  const { title, description, discountType, discountValue, isActive, products } = data;

  // Delete existing products and create new ones
  await db.bundleProduct.deleteMany({
    where: { bundleId: id },
  });

  return db.bundle.update({
    where: { id },
    data: {
      title,
      description,
      discountType,
      discountValue: parseFloat(typeof discountValue === "number" ? discountValue.toString() : discountValue),
      isActive,
      products: {
        create: products.map((p: ProductData) => ({
          productId: p.productId,
          productTitle: p.productTitle,
          variantId: p.variantId,
          variantTitle: p.variantTitle,
          quantity: parseInt(typeof p.quantity === "number" ? p.quantity.toString() : p.quantity),
          imageUrl: p.imageUrl,
          price: p.price,
        })),
      },
    },
    include: { products: true },
  });
}

export async function deleteBundle(id: string, shop: string) {
  return db.bundle.delete({
    where: { id, shop },
  });
}

export async function getActiveBundles(shop: string) {
  return db.bundle.findMany({
    where: { shop, isActive: true },
    include: { products: true },
  });
}