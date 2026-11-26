
const products = [
  {
    id: 1,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student Laptop",
    price: 55999,
    oldPrice: 62999,
    rating: 4.5,
    reviews: 120,
    badge: "Best Seller",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=900",
    description:
      "The HP Pavilion 15 is a versatile laptop for students and professionals. It offers reliable everyday performance, a comfortable keyboard, and a stylish design.",
    specs: {
      processor: "Intel Core i5 12th Gen",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      display: "15.6-inch Full HD",
      graphics: "Intel Iris Xe Graphics",
      operatingSystem: "Windows 11",
      battery: "Up to 8 hours",
      weight: "1.75 kg"
    },
    features: ["Full HD display", "Fast SSD storage", "Backlit keyboard"],
    featured: true,
    trending: true,
    flashSale: false
  },
  {
    id: 2,
    name: "Dell Inspiron 15",
    brand: "Dell",
    category: "Business Laptop",
    price: 64999,
    oldPrice: 72999,
    rating: 4.4,
    reviews: 95,
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=900",
    description:
      "The Dell Inspiron 15 is designed for productivity. It is suitable for office work, online meetings, browsing, and everyday multitasking.",
    specs: {
      processor: "Intel Core i5 13th Gen",
      ram: "16GB DDR5",
      storage: "512GB SSD",
      display: "15.6-inch Full HD",
      graphics: "Intel Iris Xe Graphics",
      operatingSystem: "Windows 11",
      battery: "Up to 9 hours",
      weight: "1.65 kg"
    },
    features: ["Anti-glare display", "Comfortable keyboard", "Fast charging"],
    featured: true,
    trending: false,
    flashSale: true
  },
  {
    id: 3,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming Laptop",
    price: 79999,
    oldPrice: 89999,
    rating: 4.7,
    reviews: 210,
    badge: "Gaming",
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=900",
    description:
      "The ASUS TUF Gaming F15 is built for gaming and demanding workloads. Its dedicated graphics and powerful processor deliver smooth performance.",
    specs: {
      processor: "Intel Core i7 12th Gen",
      ram: "16GB DDR5",
      storage: "1TB SSD",
      display: "15.6-inch Full HD 144Hz",
      graphics: "NVIDIA GeForce RTX 3050",
      operatingSystem: "Windows 11",
      battery: "Up to 6 hours",
      weight: "2.2 kg"
    },
    features: ["144Hz display", "Dedicated graphics", "Gaming keyboard"],
    featured: true,
    trending: true,
    flashSale: true
  },
  {
    id: 4,
    name: "Apple MacBook Air M2",
    brand: "Apple",
    category: "MacBook",
    price: 89999,
    oldPrice: 99999,
    rating: 4.8,
    reviews: 320,
    badge: "Top Rated",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900",
    description:
      "The MacBook Air with M2 chip combines excellent performance with a thin, lightweight design. It is ideal for creative work, study, and everyday productivity.",
    specs: {
      processor: "Apple M2 Chip",
      ram: "8GB Unified Memory",
      storage: "256GB SSD",
      display: "13.6-inch Liquid Retina",
      graphics: "Integrated 8-core GPU",
      operatingSystem: "macOS",
      battery: "Up to 18 hours",
      weight: "1.24 kg"
    },
    features: ["Apple M2 chip", "Retina display", "All-day battery"],
    featured: true,
    trending: true,
    flashSale: false
  },
  {
    id: 5,
    name: "Lenovo IdeaPad Slim 5",
    brand: "Lenovo",
    category: "Student Laptop",
    price: 58999,
    oldPrice: 67999,
    rating: 4.3,
    reviews: 86,
    badge: "Value Pick",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
    description:
      "The Lenovo IdeaPad Slim 5 is a practical laptop for students and professionals who need dependable performance in a portable design.",
    specs: {
      processor: "AMD Ryzen 5",
      ram: "16GB DDR4",
      storage: "512GB SSD",
      display: "14-inch Full HD",
      graphics: "AMD Radeon Graphics",
      operatingSystem: "Windows 11",
      battery: "Up to 8 hours",
      weight: "1.46 kg"
    },
    features: ["Slim design", "Full HD display", "Fingerprint reader"],
    featured: false,
    trending: true,
    flashSale: false
  },
  {
    id: 6,
    name: "Acer Nitro V",
    brand: "Acer",
    category: "Gaming Laptop",
    price: 74999,
    oldPrice: 84999,
    rating: 4.6,
    reviews: 145,
    badge: "Hot Deal",
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=900",
    description:
      "The Acer Nitro V is a gaming laptop designed for immersive gameplay, multitasking, and demanding applications.",
    specs: {
      processor: "Intel Core i5 13th Gen",
      ram: "16GB DDR5",
      storage: "512GB SSD",
      display: "15.6-inch Full HD 144Hz",
      graphics: "NVIDIA GeForce RTX 4050",
      operatingSystem: "Windows 11",
      battery: "Up to 6 hours",
      weight: "2.1 kg"
    },
    features: ["RTX graphics", "144Hz display", "Dual-fan cooling"],
    featured: false,
    trending: true,
    flashSale: true
  },
  {
    id: 7,
    name: "ASUS VivoBook 16",
    brand: "ASUS",
    category: "Business Laptop",
    price: 51999,
    oldPrice: 59999,
    rating: 4.2,
    reviews: 74,
    badge: "Budget Friendly",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=900",
    description:
      "The ASUS VivoBook 16 offers a large display and dependable everyday performance for office tasks, browsing, and entertainment.",
    specs: {
      processor: "Intel Core i5 12th Gen",
      ram: "8GB DDR4",
      storage: "512GB SSD",
      display: "16-inch WUXGA",
      graphics: "Intel Iris Xe Graphics",
      operatingSystem: "Windows 11",
      battery: "Up to 7 hours",
      weight: "1.88 kg"
    },
    features: ["Large display", "Lightweight design", "Fast SSD"],
    featured: false,
    trending: false,
    flashSale: false
  },
  {
    id: 8,
    name: "Apple MacBook Pro M3",
    brand: "Apple",
    category: "MacBook",
    price: 169999,
    oldPrice: 179999,
    rating: 4.9,
    reviews: 180,
    badge: "Premium",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900",
    description:
      "The MacBook Pro M3 is designed for demanding professional workflows, creative applications, and high-performance multitasking.",
    specs: {
      processor: "Apple M3 Chip",
      ram: "16GB Unified Memory",
      storage: "512GB SSD",
      display: "14-inch Liquid Retina XDR",
      graphics: "Integrated Apple GPU",
      operatingSystem: "macOS",
      battery: "Up to 18 hours",
      weight: "1.55 kg"
    },
    features: ["M3 performance", "XDR display", "Professional audio"],
    featured: true,
    trending: false,
    flashSale: false
  }
];

export default products;
