export type Produce = {
  slug: string
  name: string
  category: "fruit" | "vegetable"
  image: string
  tagline: string
  featured?: boolean
}

export const topProduce: Produce[] = [
  {
    slug: "strawberries",
    name: "Strawberries",
    category: "fruit",
    image: "/produce/strawberries.png",
    tagline: "Sweet, sun-ripened berries",
    featured: true,
  },
  {
    slug: "black-passion",
    name: "Black Passion",
    category: "fruit",
    image: "/produce/black-passion.png",
    tagline: "Rich, aromatic purple passion fruit",
    featured: true,
  },
  {
    slug: "yellow-passion",
    name: "Yellow Passion",
    category: "fruit",
    image: "/produce/yellow-passion.png",
    tagline: "Tangy golden passion fruit",
    featured: true,
  },
  {
    slug: "granadilla",
    name: "Granadilla",
    category: "fruit",
    image: "/produce/granadilla.png",
    tagline: "Delicate, sweet and refreshing",
    featured: true,
  },
  {
    slug: "tamarillo",
    name: "Tamarillo",
    category: "fruit",
    image: "/produce/tamarillo.png",
    tagline: "Vibrant tree tomatoes",
    featured: true,
  },
  {
    slug: "habanero-chillies",
    name: "Habanero Chillies",
    category: "vegetable",
    image: "/produce/habanero.png",
    tagline: "Fiery, fragrant heat",
    featured: true,
  },
]

export const moreProduce: Produce[] = [
  {
    slug: "cabbage",
    name: "Cabbage",
    category: "vegetable",
    image: "/produce/cabbage.png",
    tagline: "Crisp and fresh",
  },
  {
    slug: "cauliflower",
    name: "Cauliflower",
    category: "vegetable",
    image: "/produce/cauliflower.png",
    tagline: "Clean, firm heads",
  },
  {
    slug: "broccoli",
    name: "Broccoli",
    category: "vegetable",
    image: "/produce/broccoli.png",
    tagline: "Deep green florets",
  },
  {
    slug: "bell-peppers",
    name: "Bell Peppers",
    category: "vegetable",
    image: "/produce/bell-peppers.png",
    tagline: "Red & yellow, crunchy sweet",
  },
  {
    slug: "leeks",
    name: "Leeks",
    category: "vegetable",
    image: "/produce/leeks.png",
    tagline: "Tender and mild",
  },
  {
    slug: "radicchio",
    name: "Radicchio",
    category: "vegetable",
    image: "/produce/radicchio.png",
    tagline: "Bold, peppery leaves",
  },
]

export const allProduce: Produce[] = [...topProduce, ...moreProduce]

export const contact = {
  phonePrimary: "+254 722 819 316",
  phoneSecondary: "+254 723 062 380",
  whatsappPrimary: "254722819316",
  whatsappSecondary: "254723062380",
  location: "Kenya",
  email: "sales@dofvicto.co.ke",
}

export const valuePillars = [
  {
    title: "Fresh Produce",
    description: "Harvested at peak ripeness and handled with care to reach you fresh.",
    icon: "Sprout",
  },
  {
    title: "Local & Export Markets",
    description: "Serving customers across Kenya and supplying international buyers.",
    icon: "Globe",
  },
  {
    title: "From Trusted Farmers",
    description: "Grown on our own farms and sourced from a network of vetted farmers.",
    icon: "HandHeart",
  },
  {
    title: "Retail & Wholesale",
    description: "Flexible order volumes for households, vendors and large buyers.",
    icon: "ShoppingCart",
  },
  {
    title: "Delivery Available",
    description: "Reliable doorstep delivery across our service areas (at a fee).",
    icon: "Truck",
  },
] as const
