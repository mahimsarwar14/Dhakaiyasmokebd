import { CustomerReview } from '../types';

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-01',
    author: 'Tanvir Hossain',
    location: 'Mohammadpur, Dhaka',
    rating: 5,
    date: '2 days ago',
    productName: 'Tokyo Crazy Fruits - Watermelon Ice Salt',
    productCategory: 'nicsalts',
    title: 'Super Smooth Delivery & 100% Authentic Juice!',
    comment: 'Ordered Tokyo Watermelon Ice in the morning around 11 AM, received it by 3 PM via Pathao! Zero leakage, genuine QR scratch code verified authentic on Tokyo official site. Throat hit with 35mg is icy cold and flavor is crisp!',
    verifiedBuyer: true,
    likes: 34,
    flavorRating: 5,
    smoothnessRating: 5
  },
  {
    id: 'rev-02',
    author: 'Sakib Al Mahmud',
    location: 'Dhanmondi 27, Dhaka',
    rating: 5,
    date: '3 days ago',
    productName: 'Uwell Caliburn G3 Pod System Kit',
    productCategory: 'device',
    title: 'Best Pod device in Bangladesh right now',
    comment: 'Upgraded from G2 to G3 from Dhakaiya Smoke. The 0.6 ohm pod with freebase and 0.9 ohm with nic salt both taste outstanding! Battery lasts me full 2 days. The bKash payment was super smooth and support on WhatsApp is friendly and fast.',
    verifiedBuyer: true,
    likes: 28,
    flavorRating: 5,
    smoothnessRating: 5
  },
  {
    id: 'rev-03',
    author: 'Mahmudur Rahman',
    location: 'Gulshan 2, Dhaka',
    rating: 5,
    date: '5 days ago',
    productName: 'Geek Bar Pulse 15,000 Puffs Disposable',
    productCategory: 'disposable',
    title: 'The Pulse mode is insane! Real battery & juice monitor',
    comment: 'The Miami Mint flavor is icy, sweet and super refreshing. The OLED display showing rocket animations and exact juice percent is game-changer. Already on puff 4000 and flavor has zero drop.',
    verifiedBuyer: true,
    likes: 19,
    flavorRating: 5,
    smoothnessRating: 4
  },
  {
    id: 'rev-04',
    author: 'Fahim Ishraq',
    location: 'Agrabad, Chittagong',
    rating: 5,
    date: '1 week ago',
    productName: 'OXVA Xlim Top Fill V3 Cartridge (Pack of 3)',
    productCategory: 'coils-cartridge',
    title: 'Steadfast courier reached Ctg in 36 hours',
    comment: 'Ordered 2 packs of 0.6Ω Xlim V3 pods and a Cotton Bacon Prime. Genuine seal intact. Top fill means zero messy leaks inside my Xlim Pro. Dhakaiya Smoke is my go-to trusted shop.',
    verifiedBuyer: true,
    likes: 22,
    flavorRating: 5,
    smoothnessRating: 5
  },
  {
    id: 'rev-05',
    author: 'Zubair Ahmed',
    location: 'Uttara Sector 11, Dhaka',
    rating: 4,
    date: '1 week ago',
    productName: 'VGOD SaltNic - Mighty Mint',
    productCategory: 'nicsalts',
    title: 'Clean spearmint, no coil gunk',
    comment: 'If you want pure mint without sickening candy sweetness, this is it. Pod life easily lasts 3 weeks with this juice. Delivered neatly packaged in bubble wrap.',
    verifiedBuyer: true,
    likes: 15,
    flavorRating: 4,
    smoothnessRating: 5
  },
  {
    id: 'rev-06',
    author: 'Abrar Hasan',
    location: 'Mirpur 10, Dhaka',
    rating: 5,
    date: '2 weeks ago',
    productName: "Cotton Bacon Prime by Wick 'N' Vape",
    productCategory: 'cotton',
    title: 'Original Wick N Vape - Zero Break-in time',
    comment: 'Wicked on my Dead Rabbit RDA with dual fused claptons. Instant wicking, no dry hits at 85W! Thanks for keeping genuine vape gear accessible in BD.',
    verifiedBuyer: true,
    likes: 18,
    flavorRating: 5,
    smoothnessRating: 5
  }
];

export const STORE_STATS = {
  averageRating: 4.9,
  totalReviews: 1480,
  positiveRate: '99.2%',
  verifiedOrders: '12,500+',
  dhakaDeliveries: '8,900+',
  authenticGuarantee: '100% Genuine Imports'
};
