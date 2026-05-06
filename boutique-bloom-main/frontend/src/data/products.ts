import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import product5 from "@/assets/product-5.jpg";
import arrival1 from "@/assets/arrival-1.jpg";
import arrival2 from "@/assets/arrival-2.jpg";

export interface ColorVariant {
  name: string;
  hex: string;
  price: number;
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  colors: ColorVariant[];
  defaultImages: string[];
  isBestSeller: boolean;
  isNewArrival: boolean;
  createdAt: string;
}

export const categories = [
  "All",
  "Sarees",
  "Pants",
  "Dresses",
  "Tops",
  "Accessories",
];

// Mock data – will be replaced by backend API calls
export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Elastic Waist",
    category: "Pants",
    description: "Comfortable elastic waist pants with premium stretch fabric. Perfect for everyday wear with a modern silhouette.",
    basePrice: 110,
    colors: [
      { name: "Navy", hex: "#1a1a2e", price: 110, images: [product1] },
      { name: "Sky Blue", hex: "#74b9ff", price: 120, images: [product1] },
      { name: "Mint", hex: "#55efc4", price: 115, images: [product1] },
    ],
    defaultImages: [product1],
    isBestSeller: false,
    isNewArrival: false,
    createdAt: "2026-01-15",
  },
  {
    id: "2",
    name: "Tailored Stretch",
    category: "Pants",
    description: "Turn it up with our tailored stretch pants. Crafted for the perfect fit with premium cotton blend.",
    basePrice: 180,
    colors: [
      { name: "Dark Navy", hex: "#1a1a2e", price: 180, images: [product4] },
      { name: "Charcoal", hex: "#2d3436", price: 180, images: [product4] },
      { name: "Royal Blue", hex: "#74b9ff", price: 190, images: [product4] },
    ],
    defaultImages: [product4],
    isBestSeller: true,
    isNewArrival: false,
    createdAt: "2026-02-01",
  },
  {
    id: "3",
    name: "Technical Silk",
    category: "Tops",
    description: "Make a splash with our technical silk top. Lightweight, breathable, and elegant.",
    basePrice: 120,
    colors: [
      { name: "Olive", hex: "#6b705c", price: 120, images: [product2] },
      { name: "Navy", hex: "#1a1a2e", price: 120, images: [product2] },
      { name: "Stone", hex: "#b7b7a4", price: 125, images: [product2] },
    ],
    defaultImages: [product2],
    isBestSeller: true,
    isNewArrival: false,
    createdAt: "2026-02-10",
  },
  {
    id: "4",
    name: "Cool Weave",
    category: "Dresses",
    description: "The anywhere dress in cool weave fabric. Versatile and comfortable for any occasion.",
    basePrice: 210,
    colors: [
      { name: "Navy", hex: "#1a1a2e", price: 210, images: [product3] },
      { name: "Chocolate", hex: "#6b4226", price: 210, images: [product3] },
      { name: "Stone", hex: "#b7b7a4", price: 215, images: [product3] },
    ],
    defaultImages: [product3],
    isBestSeller: true,
    isNewArrival: false,
    createdAt: "2026-03-01",
  },
  {
    id: "5",
    name: "High Tillie",
    category: "Pants",
    description: "High-waisted pants with a tailored fit. Modern design meets traditional craftsmanship.",
    basePrice: 110,
    colors: [
      { name: "Navy", hex: "#1a1a2e", price: 110, images: [product5] },
      { name: "Stone", hex: "#b7b7a4", price: 115, images: [product5] },
      { name: "Olive", hex: "#6b705c", price: 110, images: [product5] },
      { name: "Rose", hex: "#c44569", price: 120, images: [product5] },
    ],
    defaultImages: [product5],
    isBestSeller: false,
    isNewArrival: true,
    createdAt: "2026-03-15",
  },
  {
    id: "6",
    name: "Tailored Stretch",
    category: "Pants",
    description: "Classic tailored stretch pants with refined finish.",
    basePrice: 140,
    colors: [
      { name: "Navy", hex: "#1a1a2e", price: 140, images: [arrival1] },
    ],
    defaultImages: [arrival1],
    isBestSeller: false,
    isNewArrival: false,
    createdAt: "2026-01-20",
  },
  {
    id: "7",
    name: "Silk Saree",
    category: "Sarees",
    description: "Handcrafted traditional silk saree with gold embroidery. A timeless piece for special occasions.",
    basePrice: 350,
    colors: [
      { name: "Red Wine", hex: "#722f37", price: 350, images: [arrival2] },
      { name: "Royal Blue", hex: "#1a1a6e", price: 360, images: [arrival2] },
    ],
    defaultImages: [arrival2],
    isBestSeller: false,
    isNewArrival: true,
    createdAt: "2026-04-01",
  },
  {
    id: "8",
    name: "Cotton Saree",
    category: "Sarees",
    description: "Premium cotton saree with gold plating. Comfortable and elegant for daily wear.",
    basePrice: 180,
    colors: [
      { name: "Cream", hex: "#f5f0e1", price: 180, images: [product3] },
      { name: "Olive", hex: "#6b705c", price: 185, images: [product3] },
    ],
    defaultImages: [product3],
    isBestSeller: false,
    isNewArrival: true,
    createdAt: "2026-04-05",
  },
];

// Helper functions for filtering
export const getBestSellers = () => mockProducts.filter((p) => p.isBestSeller);
export const getNewArrivals = () => mockProducts.filter((p) => p.isNewArrival);
export const getByCategory = (cat: string) =>
  cat === "All" ? mockProducts : mockProducts.filter((p) => p.category === cat);
