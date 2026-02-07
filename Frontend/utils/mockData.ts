import type { DashboardData } from '../types';

const platforms = ['Amazon', 'Flipkart', 'BigBasket', 'Blinkit', 'Swiggy Instamart', 'Zepto', 'Instamart'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata'];
const areas = {
  'Mumbai': ['Andheri', 'Bandra', 'Powai', 'Malad', 'Goregaon'],
  'Delhi': ['Connaught Place', 'Rohini', 'Dwarka', 'Karol Bagh', 'Saket'],
  'Bangalore': ['Koramangala', 'Whitefield', 'Indiranagar', 'HSR Layout', 'Jayanagar'],
  'Hyderabad': ['Hitech City', 'Gachibowli', 'Madhapur', 'Banjara Hills', 'Jubilee Hills'],
  'Chennai': ['T Nagar', 'Anna Nagar', 'Velachery', 'Adyar', 'Porur'],
  'Pune': ['Kothrud', 'Hinjewadi', 'Viman Nagar', 'Aundh', 'Wakad'],
  'Kolkata': ['Salt Lake', 'Park Street', 'Ballygunge', 'New Town', 'Rajarhat']
};
const skus = [
  'Premium Coffee Beans 500g',
  'Organic Green Tea 100 Bags',
  'Whole Wheat Pasta 500g',
  'Extra Virgin Olive Oil 1L',
  'Dark Chocolate Bar 100g',
  'Almond Butter 250g',
  'Protein Powder Vanilla 1kg',
  'Quinoa Seeds 500g',
  'Chia Seeds 250g',
  'Honey Pure 500g',
  'Oats Rolled 1kg',
  'Peanut Butter Crunchy 500g',
  'Coconut Oil 500ml',
  'Apple Cider Vinegar 500ml',
  'Granola Mix 400g',
  'Brown Rice 1kg',
  'Mixed Nuts 200g',
  'Greek Yogurt 400g',
  'Protein Bar Chocolate 6pk',
  'Energy Drink Sugar-Free 250ml'
];

const productImages = [
  'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1551462147-37e8f8e5b1f7?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1511381939415-e44015466834?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1587049352846-4a222e784720?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1579722821273-0f6c7d6007c8?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1574085733277-851d9d856a3a?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1598575413562-f637b2e67b00?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1600958782994-d995725e2f5f?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1571212515416-fef01fc43637?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1581798459219-c27f4870aacd?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=100&h=100&fit=crop'
];

function getRandomDate(daysBack: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysBack);
  return date.toISOString().split('T')[0];
}

function getRandomTime(): string {
  const hour = Math.floor(Math.random() * 24);
  const minute = Math.floor(Math.random() * 60);
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

function getRandomArea(city: string): string {
  const cityAreas = areas[city as keyof typeof areas] || ['Central', 'North', 'South'];
  return cityAreas[Math.floor(Math.random() * cityAreas.length)];
}

export function generateMockData(): DashboardData[] {
  const data: DashboardData[] = [];
  
  for (let day = 0; day < 30; day++) {
    const date = getRandomDate(day);
    
    platforms.forEach(platform => {
      cities.forEach(city => {
        skus.forEach((sku, index) => {
          // Not all SKUs available on all platforms/cities
          if (Math.random() > 0.7) return;
          
          const isInStock = Math.random() > 0.15; // 85% in stock rate
          const osa = isInStock ? 85 + Math.random() * 15 : Math.random() * 40;
          const mrp = 200 + Math.random() * 800;
          const discount = Math.random() * 40;
          const sellingPrice = mrp * (1 - discount / 100);
          const gmvLoss = isInStock ? 0 : Math.random() * 50000;
          const isListed = Math.random() > 0.1; // 90% listed
          
          data.push({
            date,
            platform,
            skuName: sku,
            city,
            areaName: getRandomArea(city),
            pincode: `${400000 + Math.floor(Math.random() * 100000)}`,
            availabilityStatus: isInStock ? 'In Stock' : 'OOS',
            osa: Math.round(osa * 10) / 10,
            productUrl: `https://${platform.toLowerCase()}.com/product/${index}`,
            productImage: productImages[index],
            mrp: Math.round(mrp),
            sellingPrice: Math.round(sellingPrice),
            discount: Math.round(discount * 10) / 10,
            gmvLoss: Math.round(gmvLoss),
            assortmentFlag: isListed ? 'Listed' : 'Not Listed',
            crawlTime: `${date} ${getRandomTime()}`
          });
        });
      });
    });
  }
  
  return data;
}