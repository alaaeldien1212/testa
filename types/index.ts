export interface Property {
  id: string;
  name: string;
  location: string;
  description: string;
  price: number;
  hourlyPricing: {
    fourHours: number;
    sixHours: number;
    twelveHours: number;
  };
  rating: number;
  reviews: number;
  image: string;
  images: string[];
  amenities: string[];
  hostName: string;
  hostId: string;
  hostAvatar?: string;
  isAvailable: boolean;
  houseRules: {
    checkIn: string;
    checkOut: string;
    maxGuests: number;
    smokingAllowed: boolean;
    petsAllowed: boolean;
    partiesAllowed: boolean;
    quietHours: string;
    additionalRules: string[];
  };
}

export interface Booking {
  id: string;
  property: Property;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
}

export interface Message {
  id: string;
  sender: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  propertyId: string;
  rating: number;
  comment: string;
  createdAt: string;
  helpful: number;
}