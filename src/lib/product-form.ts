export const PRODUCT_CATEGORIES = [
  "Rumah & Gedung",
  "Pertanian",
  "Industri",
  "Edukasi & Maker",
] as const;

export const PRODUCT_STOCKS = ["Tersedia", "Pre-order", "Habis"] as const;

export type ProductStock = (typeof PRODUCT_STOCKS)[number];

export type ProductSpecValue = {
  key: string;
  value: string;
};

export type ProductFormValues = {
  name: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  price: string;
  stock: ProductStock;
  image: string;
  featured: boolean;
  sortOrder: string;
  specs: ProductSpecValue[];
};

export type ProductFormField = keyof ProductFormValues;

export type ProductFormState = {
  error?: string;
  fieldErrors?: Partial<Record<ProductFormField, string>>;
  values?: ProductFormValues;
} | null;
