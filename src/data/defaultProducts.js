
const catalogueRows = [
  [1,"HP Pavilion 15","HP","Student Laptop",55999,62999,4.5,120,"Best Seller","https://images.unsplash.com/photo-1758611971270-89ce7ed506e1?auto=format&fit=crop&w=900&q=85","Intel Core i5 12th Gen","16GB DDR4","512GB SSD","15.6-inch Full HD","Intel Iris Xe Graphics","Windows 11","Up to 8 hours","1.75 kg",true,true,false],
  [2,"Dell Inspiron 15","Dell","Business Laptop",64999,72999,4.4,95,"Popular","https://images.unsplash.com/photo-1715576423797-55c95b3bd9f8?auto=format&fit=crop&w=900&q=85","Intel Core i5 13th Gen","16GB DDR5","512GB SSD","15.6-inch Full HD","Intel Iris Xe Graphics","Windows 11","Up to 9 hours","1.65 kg",true,false,true],
  [3,"ASUS TUF Gaming F15","ASUS","Gaming Laptop",79999,89999,4.7,210,"Gaming","https://images.unsplash.com/photo-1771015310937-6754da25e49a?auto=format&fit=crop&w=900&q=85","Intel Core i7 12th Gen","16GB DDR5","1TB SSD","15.6-inch Full HD 144Hz","NVIDIA GeForce RTX 3050","Windows 11","Up to 6 hours","2.2 kg",true,true,true],
  [4,"Apple MacBook Air M2","Apple","MacBook",89999,99999,4.8,320,"Top Rated","https://images.unsplash.com/photo-1511385348-a52b4a160dc2?auto=format&fit=crop&w=900&q=85","Apple M2 Chip","8GB Unified Memory","256GB SSD","13.6-inch Liquid Retina","Integrated 8-core GPU","macOS","Up to 18 hours","1.24 kg",true,true,false],
  [5,"Lenovo IdeaPad Slim 5","Lenovo","Student Laptop",58999,67999,4.3,86,"Value Pick","https://images.unsplash.com/photo-1768219565623-501f93ae384b?auto=format&fit=crop&w=900&q=85","AMD Ryzen 5 7530U","16GB DDR4","512GB SSD","14-inch Full HD","AMD Radeon Graphics","Windows 11","Up to 8 hours","1.46 kg",false,true,false],
  [6,"Acer Nitro V","Acer","Gaming Laptop",74999,84999,4.6,145,"Hot Deal","https://images.unsplash.com/photo-1684127987312-43455fd95925?auto=format&fit=crop&w=900&q=85","Intel Core i5 13th Gen","16GB DDR5","512GB SSD","15.6-inch Full HD 144Hz","NVIDIA GeForce RTX 4050","Windows 11","Up to 6 hours","2.1 kg",false,true,true],
  [7,"ASUS VivoBook 16","ASUS","Business Laptop",51999,59999,4.2,74,"Budget Friendly","https://images.unsplash.com/photo-1743151982683-8939688b1e79?auto=format&fit=crop&w=900&q=85","Intel Core i5 12th Gen","8GB DDR4","512GB SSD","16-inch WUXGA","Intel Iris Xe Graphics","Windows 11","Up to 7 hours","1.88 kg",false,false,false],
  [8,"Apple MacBook Pro M3","Apple","MacBook",169999,179999,4.9,180,"Premium","https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85","Apple M3 Chip","16GB Unified Memory","512GB SSD","14-inch Liquid Retina XDR","Integrated Apple GPU","macOS","Up to 18 hours","1.55 kg",true,false,false],

  [9,"Lenovo LOQ 15","Lenovo","Gaming Laptop",82999,92999,4.1,61,"New Arrival","https://images.unsplash.com/photo-1617507171089-6cb9aa5add36?auto=format&fit=crop&w=900&q=85","Intel Core i5 13450HX","16GB DDR5","512GB SSD","15.6-inch FHD 144Hz","GeForce RTX 4050","Windows 11","Up to 6 hours","1.40 kg",true,true,true],
  [10,"HP Victus 16","HP","Gaming Laptop",87999,97999,4.2,74,"Popular Choice","https://images.unsplash.com/photo-1760999896198-b7e780e42500?auto=format&fit=crop&w=900&q=85","AMD Ryzen 7 7840HS","16GB DDR5","1TB SSD","16.1-inch FHD 144Hz","GeForce RTX 4060","Windows 11","Up to 7 hours","1.52 kg",false,false,false],
  [11,"MSI Katana 15","MSI","Gaming Laptop",94999,104999,4.3,87,"Best Value","https://images.unsplash.com/photo-1771014817844-327a14245bd1?auto=format&fit=crop&w=900&q=85","Intel Core i7 13620H","16GB DDR5","1TB SSD","15.6-inch FHD 144Hz","GeForce RTX 4060","Windows 11","Up to 8 hours","1.64 kg",false,true,false],
  [12,"Acer Predator Helios Neo 16","Acer","Gaming Laptop",119999,129999,4.4,100,"Top Pick","https://images.unsplash.com/photo-1647489238455-fd12b591d064?auto=format&fit=crop&w=900&q=85","Intel Core i7 14700HX","16GB DDR5","1TB SSD","16-inch WQXGA 165Hz","GeForce RTX 4060","Windows 11","Up to 9 hours","1.76 kg",true,false,true],
  [13,"ASUS ROG Strix G16","ASUS","Gaming Laptop",139999,149999,4.5,113,"New Arrival","https://images.unsplash.com/photo-1647782434770-dbe06fc5bba6?auto=format&fit=crop&w=900&q=85","Intel Core i7 13650HX","16GB DDR5","1TB SSD","16-inch FHD 165Hz","GeForce RTX 4070","Windows 11","Up to 6 hours","1.88 kg",false,true,false],
  [14,"Dell G15 5530","Dell","Gaming Laptop",99999,109999,4.6,126,"Popular Choice","https://images.unsplash.com/photo-1625510819302-dc1d2a71e332?auto=format&fit=crop&w=900&q=85","Intel Core i7 13650HX","16GB DDR5","1TB SSD","15.6-inch FHD 165Hz","GeForce RTX 4060","Windows 11","Up to 7 hours","2.00 kg",false,false,false],
  [15,"Gigabyte G5 KF","Gigabyte","Gaming Laptop",89999,99999,4.7,139,"Best Value","https://images.unsplash.com/photo-1656639969809-ebc544c96955?auto=format&fit=crop&w=900&q=85","Intel Core i5 12500H","16GB DDR4","512GB SSD","15.6-inch FHD 144Hz","GeForce RTX 4060","Windows 11","Up to 8 hours","2.12 kg",true,true,false],
  [16,"MSI Cyborg 15","MSI","Gaming Laptop",77999,87999,4.8,152,"Top Pick","https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=85","Intel Core i5 12450H","16GB DDR5","512GB SSD","15.6-inch FHD 144Hz","GeForce RTX 4050","Windows 11","Up to 9 hours","2.24 kg",false,false,true],

  [17,"Acer Aspire 5","Acer","Student Laptop",48999,55999,4.1,165,"New Arrival","https://images.unsplash.com/photo-1758611971148-891783785fa2?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","8GB DDR4","512GB SSD","15.6-inch Full HD","Intel Iris Xe","Windows 11","Up to 6 hours","1.40 kg",false,true,false],
  [18,"Lenovo IdeaPad 1","Lenovo","Student Laptop",37999,42999,4.2,178,"Popular Choice","https://images.unsplash.com/photo-1758612215020-842383aadb9e?auto=format&fit=crop&w=900&q=85","AMD Ryzen 5 5500U","8GB DDR4","512GB SSD","15.6-inch Full HD","AMD Radeon Graphics","Windows 11","Up to 7 hours","1.52 kg",true,false,false],
  [19,"ASUS Vivobook Go 15","ASUS","Student Laptop",42999,48999,4.3,191,"Best Value","https://images.unsplash.com/photo-1709536777126-238639005f7a?auto=format&fit=crop&w=900&q=85","AMD Ryzen 5 7520U","8GB LPDDR5","512GB SSD","15.6-inch Full HD","AMD Radeon 610M","Windows 11","Up to 8 hours","1.64 kg",false,true,true],
  [20,"HP 15s","HP","Student Laptop",46999,52999,4.4,204,"Top Pick","https://images.unsplash.com/photo-1535341000823-01aa350a4fbb?auto=format&fit=crop&w=900&q=85","Intel Core i3 1315U","8GB DDR4","512GB SSD","15.6-inch Full HD","Intel UHD Graphics","Windows 11","Up to 9 hours","1.76 kg",false,false,false],
  [21,"Dell Vostro 3420","Dell","Student Laptop",49999,56999,4.5,217,"New Arrival","https://images.unsplash.com/photo-1640551497504-ec05b9e50b50?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","8GB DDR4","512GB SSD","14-inch Full HD","Intel Iris Xe","Windows 11","Up to 6 hours","1.88 kg",true,true,false],
  [22,"Samsung Galaxy Book4","Samsung","Student Laptop",64999,72999,4.6,230,"Popular Choice","https://images.unsplash.com/photo-1728836882608-6911cc2d6fb6?auto=format&fit=crop&w=900&q=85","Intel Core i5 1335U","16GB LPDDR4x","512GB SSD","15.6-inch Full HD","Intel Iris Xe","Windows 11","Up to 7 hours","2.00 kg",false,false,true],
  [23,"MSI Modern 14","MSI","Student Laptop",54999,61999,4.7,243,"Best Value","https://images.unsplash.com/photo-1727132528134-4e447d37d074?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","16GB DDR4","512GB SSD","14-inch Full HD","Intel Iris Xe","Windows 11","Up to 8 hours","2.12 kg",false,true,false],
  [24,"Infinix INBook Y2 Plus","Infinix","Student Laptop",32999,37999,4.8,256,"Top Pick","https://images.unsplash.com/photo-1715577076385-034a175f4dee?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","8GB LPDDR4X","512GB SSD","15.6-inch Full HD","Intel UHD Graphics","Windows 11","Up to 9 hours","2.24 kg",true,false,false],

  [25,"Lenovo ThinkPad E14 Gen 5","Lenovo","Business Laptop",89999,99999,4.1,269,"New Arrival","https://images.unsplash.com/photo-1715576858936-5f3e0249673f?auto=format&fit=crop&w=900&q=85","Intel Core i5 1335U","16GB DDR5","512GB SSD","14-inch WUXGA","Intel Iris Xe","Windows 11","Up to 6 hours","1.40 kg",false,true,false],
  [26,"HP ProBook 440 G10","HP","Business Laptop",92999,102999,4.2,282,"Popular Choice","https://images.unsplash.com/photo-1653820278078-b48ce5bdc28f?auto=format&fit=crop&w=900&q=85","Intel Core i5 1335U","16GB DDR4","512GB SSD","14-inch Full HD","Intel Iris Xe","Windows 11","Up to 7 hours","1.52 kg",true,false,true],
  [27,"Dell Latitude 5440","Dell","Business Laptop",109999,119999,4.3,295,"Best Value","https://images.unsplash.com/photo-1737703638422-2cfa152cdcb7?auto=format&fit=crop&w=900&q=85","Intel Core i5 1345U","16GB DDR5","512GB SSD","14-inch FHD+","Intel Iris Xe","Windows 11","Up to 8 hours","1.64 kg",false,true,false],
  [28,"ASUS ExpertBook B1","ASUS","Business Laptop",57999,65999,4.4,308,"Top Pick","https://images.unsplash.com/photo-1645441971631-510e0a83b538?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","16GB DDR4","512GB SSD","15.6-inch Full HD","Intel Iris Xe","Windows 11","Up to 9 hours","1.76 kg",false,false,false],
  [29,"Acer TravelMate P2","Acer","Business Laptop",61999,69999,4.5,321,"New Arrival","https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85","Intel Core i5 1335U","16GB DDR4","512GB SSD","15.6-inch Full HD","Intel Iris Xe","Windows 11","Up to 6 hours","1.88 kg",true,true,false],
  [30,"Microsoft Surface Laptop 5","Microsoft","Business Laptop",124999,134999,4.6,334,"Popular Choice","https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=85","Intel Core i5 1235U","8GB LPDDR5x","512GB SSD","13.5-inch PixelSense","Intel Iris Xe","Windows 11","Up to 7 hours","2.00 kg",false,false,true],
  [31,"Lenovo ThinkBook 14","Lenovo","Business Laptop",72999,81999,4.7,347,"Best Value","https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=85","AMD Ryzen 7 7730U","16GB DDR4","1TB SSD","14-inch WUXGA","AMD Radeon Graphics","Windows 11","Up to 8 hours","1.52 kg",false,true,false],
  [32,"Dell Vostro 5630","Dell","Business Laptop",84999,94999,4.8,360,"Top Pick","https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85","Intel Core i7 1355U","16GB DDR4","512GB SSD","16-inch FHD+","Intel Iris Xe","Windows 11","Up to 9 hours","1.64 kg",true,false,false],

  [33,"Apple MacBook Air M1","Apple","MacBook",74999,84999,4.7,373,"New Arrival","https://images.unsplash.com/photo-1544237538-6fae2b56441c?auto=format&fit=crop&w=900&q=85","Apple M1 Chip","8GB Unified Memory","256GB SSD","13.3-inch Retina","Integrated 7-core GPU","macOS","Up to 18 hours","1.2 kg",true,true,true],
  [34,"Apple MacBook Air M2 15-inch","Apple","MacBook",114999,124999,4.8,386,"Popular Choice","https://images.unsplash.com/photo-1659135890084-930731031f40?auto=format&fit=crop&w=900&q=85","Apple M2 Chip","8GB Unified Memory","512GB SSD","15.3-inch Liquid Retina","Integrated 10-core GPU","macOS","Up to 18 hours","1.2 kg",false,false,false],
  [35,"Apple MacBook Air M3 13-inch","Apple","MacBook",109999,119999,4.9,399,"Best Value","https://images.unsplash.com/photo-1738707060349-c92b5b15bf80?auto=format&fit=crop&w=900&q=85","Apple M3 Chip","16GB Unified Memory","256GB SSD","13.6-inch Liquid Retina","Integrated 8-core GPU","macOS","Up to 18 hours","1.2 kg",false,true,false],
  [36,"Apple MacBook Air M3 15-inch","Apple","MacBook",134999,144999,4.1,412,"Top Pick","https://images.unsplash.com/photo-1643576780112-d390f5de9241?auto=format&fit=crop&w=900&q=85","Apple M3 Chip","16GB Unified Memory","512GB SSD","15.3-inch Liquid Retina","Integrated 10-core GPU","macOS","Up to 18 hours","1.2 kg",true,false,false],
  [37,"Apple MacBook Pro M3 Pro","Apple","MacBook",199999,214999,4.2,425,"New Arrival","https://images.unsplash.com/photo-1516424716439-aeccb78c41c8?auto=format&fit=crop&w=900&q=85","Apple M3 Pro Chip","18GB Unified Memory","512GB SSD","14.2-inch Liquid Retina XDR","18-core GPU","macOS","Up to 18 hours","1.2 kg",false,true,true],
  [38,"Apple MacBook Pro M3 Max","Apple","MacBook",329999,349999,4.3,438,"Popular Choice","https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=85","Apple M3 Max Chip","36GB Unified Memory","1TB SSD","16.2-inch Liquid Retina XDR","30-core GPU","macOS","Up to 18 hours","1.2 kg",false,false,false],
  [39,"Apple MacBook Pro M2 Pro","Apple","MacBook",189999,204999,4.4,451,"Best Value","https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=85","Apple M2 Pro Chip","16GB Unified Memory","512GB SSD","14.2-inch Liquid Retina XDR","16-core GPU","macOS","Up to 18 hours","1.2 kg",true,true,false],
  [40,"Apple MacBook Pro M2 Max","Apple","MacBook",279999,299999,4.5,464,"Top Pick","https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=900&q=85","Apple M2 Max Chip","32GB Unified Memory","1TB SSD","16.2-inch Liquid Retina XDR","30-core GPU","macOS","Up to 18 hours","1.2 kg",false,false,false]
];

const products = catalogueRows.map(([
  id, name, brand, category, price, oldPrice, rating, reviews, badge, image,
  processor, ram, storage, display, graphics, operatingSystem, battery, weight,
  featured, trending, flashSale
]) => ({
  id,
  name,
  brand,
  category,
  price,
  oldPrice,
  rating,
  reviews,
  badge,
  image,
  description: `${name} is designed for ${category.toLowerCase()} users, with ${processor}, ${ram} memory and ${storage} storage for dependable everyday performance.`,
  specs: {
    processor,
    ram,
    storage,
    display,
    graphics,
    operatingSystem,
    battery,
    weight
  },
  features: [
    `${display} display`,
    `${storage} storage`,
    `${ram} memory`
  ],
  featured,
  trending,
  flashSale
}));

export default products;
