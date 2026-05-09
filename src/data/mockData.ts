import type { Category, Dish, MenuSection, Restaurant } from "../types/restaurant";
import type { Order } from "../types/order";
import type { UserProfile } from "../types/user";

export const categories: Category[] = [
  { id: "cat-pizza", name: "Pizza", icon: "mdi:pizza" },
  { id: "cat-burger", name: "Burger", icon: "mdi:hamburger" },
  { id: "cat-sushi", name: "Sushi", icon: "mdi:sushi" },
  { id: "cat-dessert", name: "Dessert", icon: "mdi:cupcake" },
  { id: "cat-drinks", name: "Boissons", icon: "mdi:bottle-soda" },
];

export const restaurants: Restaurant[] = [
  {
    id: "rest-1",
    slug: "artisan-pizza",
    name: "L'Artisan de la Pizza",
    description: "Pizza artisanale et ingrédients frais.",
    imageUrl:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    rating: 4.8,
    deliveryFee: 0,
    deliveryTimeMin: 20,
    deliveryTimeMax: 30,
    categories: [categories[0]],
  },
  {
    id: "rest-2",
    slug: "fresh-go-bowls",
    name: "Fresh & Go Bowls",
    description: "Healthy bowls, frais et rapides.",
    imageUrl:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600",
    rating: 4.5,
    deliveryFee: 1.9,
    deliveryTimeMin: 15,
    deliveryTimeMax: 25,
    categories: [categories[2], categories[3]],
  },
  {
    id: "rest-3",
    slug: "sushi-zen",
    name: "Sushi Zen",
    description: "Sushis et makis premium.",
    imageUrl:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&q=80&w=600",
    rating: 4.6,
    deliveryFee: 2.2,
    deliveryTimeMin: 25,
    deliveryTimeMax: 35,
    categories: [categories[2]],
  },
];

export const dishes: Dish[] = [
  {
    id: "dish-1",
    name: "Classic Cheese",
    description: "Burger classique fromage.",
    imageUrl:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=300",
    price: 9.5,
  },
  {
    id: "dish-2",
    name: "Salmon Maki Set",
    description: "Maki saumon x8.",
    imageUrl:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&q=80&w=300",
    price: 14.2,
  },
  {
    id: "dish-3",
    name: "Marguerita Royale",
    description: "Pizza tomate, mozzarella.",
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=300",
    price: 12.0,
  },
  {
    id: "dish-4",
    name: "Choco Velvet",
    description: "Dessert chocolat.",
    imageUrl:
      "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=300",
    price: 4.5,
  },
];

export const menusByRestaurant: Record<string, MenuSection[]> = {
  "artisan-pizza": [
    {
      id: "menu-1",
      title: "Pizzas",
      items: [dishes[2]],
    },
  ],
  "fresh-go-bowls": [
    {
      id: "menu-2",
      title: "Bowls",
      items: [dishes[1]],
    },
  ],
  "sushi-zen": [
    {
      id: "menu-3",
      title: "Sushis",
      items: [dishes[1]],
    },
  ],
};

export const defaultUser: UserProfile = {
  id: "user-1",
  fullName: "Julien Dupont",
  email: "julien.dupont@email.com",
  phone: "+33 6 12 34 56 78",
  avatarUrl:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200&h=200",
  addresses: [
    {
      id: "addr-1",
      label: "Maison",
      line1: "123 Rue Paris",
      city: "Paris",
      postalCode: "75001",
      isDefault: true,
    },
  ],
};

export const sampleOrders: Order[] = [
  {
    id: "order-1",
    restaurant: restaurants[0],
    items: [
      { id: "ci-1", dish: dishes[2], quantity: 1 },
      { id: "ci-2", dish: dishes[0], quantity: 1 },
    ],
    status: "delivered",
    total: 21.5,
    createdAt: new Date().toISOString(),
    timeline: [
      { status: "confirmed", timestamp: new Date().toISOString() },
      { status: "delivered", timestamp: new Date().toISOString() },
    ],
  },
];
