export type Category = {
  id: string;
  name: string;
  icon?: string;
};

export type Restaurant = {
  id: string;
  slug: string;
  name: string;
  description?: string;
  imageUrl?: string;
  category?: string;
  rating?: number;
  deliveryFee?: number;
  deliveryTimeMin?: number;
  deliveryTimeMax?: number;
  categories?: Category[];
};

export type DishOption = {
  id: string;
  name: string;
  priceDelta?: number;
};

export type DishOptionGroup = {
  id: string;
  name: string;
  required?: boolean;
  maxSelect?: number;
  options: DishOption[];
};

export type Dish = {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  isAvailable?: boolean;
  options?: DishOption[];
  optionGroups?: DishOptionGroup[];
};

export type MenuSection = {
  id: string;
  title: string;
  items: Dish[];
};
