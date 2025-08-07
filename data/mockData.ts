import { Property, Booking, Message } from '@/types';
import { Review } from '@/types';

export const mockProperties: Property[] = [
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    name: 'Modern Loft in Downtown',
    location: 'San Francisco, CA',
    description: 'Stunning modern loft with city views, perfect for business travelers and urban explorers.',
    price: 120,
    hourlyPricing: {
      fourHours: 25,
      sixHours: 22,
      twelveHours: 20,
    },
    rating: 4.8,
    reviews: 142,
    image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
    images: [
      'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2290753/pexels-photo-2290753.jpeg?auto=compress&cs=tinysrgb&w=800',
    ],
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning'],
    hostName: 'Sarah Chen',
    hostAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    isAvailable: true,
    houseRules: {
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      maxGuests: 4,
      smokingAllowed: false,
      petsAllowed: false,
      partiesAllowed: false,
      quietHours: '10:00 PM - 8:00 AM',
      additionalRules: [
        'No shoes inside the apartment',
        'Please keep the space clean and tidy',
        'Report any damages immediately'
      ]
    },
  },
  {
    id: 'b1c2d3e4-f5a6-7890-1234-567890abcdef',
    name: 'Cozy Beach House',
    location: 'Malibu, CA',
    description: 'Charming beach house steps away from the ocean, perfect for a relaxing getaway.',
    price: 200,
    hourlyPricing: {
      fourHours: 45,
      sixHours: 42,
      twelveHours: 38,
    },
    rating: 4.9,
    reviews: 89,
    image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    images: [
      'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    ],
    amenities: ['Ocean View', 'WiFi', 'Kitchen', 'Beach Access'],
    hostName: 'Mike Johnson',
    hostAvatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
    isAvailable: true,
    houseRules: {
      checkIn: '4:00 PM',
      checkOut: '10:00 AM',
      maxGuests: 6,
      smokingAllowed: false,
      petsAllowed: true,
      partiesAllowed: false,
      quietHours: '9:00 PM - 7:00 AM',
      additionalRules: [
        'Beach equipment must be rinsed after use',
        'No glass containers on the beach',
        'Please close all windows during rain'
      ]
    },
  },
  {
    id: 'c3d4e5f6-a7b8-9012-3456-789012345678',
    name: 'Mountain Cabin Retreat',
    location: 'Aspen, CO',
    description: 'Rustic mountain cabin surrounded by nature, ideal for outdoor enthusiasts.',
    price: 180,
    hourlyPricing: {
      fourHours: 35,
      sixHours: 32,
      twelveHours: 28,
    },
    rating: 4.7,
    reviews: 76,
    image: 'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=800',
    images: [
      'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=800',
    ],
    amenities: ['Fireplace', 'Mountain View', 'Hiking Trails', 'Hot Tub'],
    hostName: 'Emma Wilson',
    hostAvatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
    isAvailable: true,
    houseRules: {
      checkIn: '2:00 PM',
      checkOut: '12:00 PM',
      maxGuests: 8,
      smokingAllowed: true,
      petsAllowed: true,
      partiesAllowed: true,
      quietHours: '11:00 PM - 7:00 AM',
      additionalRules: [
        'Outdoor smoking only',
        'Maximum 10 people for parties',
        'Clean up after outdoor activities',
        'Respect wildlife and nature'
      ]
    },
  },
  {
    id: 'd4e5f6a7-b8c9-0123-4567-890123456789',
    name: 'Urban Studio Apartment',
    location: 'New York, NY',
    description: 'Compact and stylish studio in the heart of Manhattan, perfect for solo travelers.',
    price: 95,
    hourlyPricing: {
      fourHours: 18,
      sixHours: 16,
      twelveHours: 14,
    },
    rating: 4.6,
    reviews: 203,
    image: 'https://images.pexels.com/photos/2062431/pexels-photo-2062431.jpeg?auto=compress&cs=tinysrgb&w=800',
    images: [
      'https://images.pexels.com/photos/2062431/pexels-photo-2062431.jpeg?auto=compress&cs=tinysrgb&w=800',
    ],
    amenities: ['WiFi', 'Kitchen', 'Gym Access', 'Rooftop'],
    hostName: 'David Kim',
    hostAvatar: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=150',
    isAvailable: true,
    houseRules: {
      checkIn: '3:00 PM',
      checkOut: '11:00 AM',
      maxGuests: 2,
      smokingAllowed: false,
      petsAllowed: false,
      partiesAllowed: false,
      quietHours: '10:00 PM - 8:00 AM',
      additionalRules: [
        'Building quiet hours strictly enforced',
        'No visitors after 10:00 PM',
        'Use elevator for luggage'
      ]
    },
  },
];

export const mockBookings: Booking[] = [
  {
    id: 'e5f6a7b8-c9d0-1234-5678-901234567890',
    property: mockProperties[0],
    checkIn: 'Mar 15',
    checkOut: 'Mar 18',
    guests: 2,
    totalPrice: 360,
    status: 'confirmed',
    createdAt: '2024-02-01',
  },
  {
    id: 'f6a7b8c9-d0e1-2345-6789-012345678901',
    property: mockProperties[1],
    checkIn: 'Apr 22',
    checkOut: 'Apr 25',
    guests: 4,
    totalPrice: 600,
    status: 'pending',
    createdAt: '2024-02-15',
  },
  {
    id: 'a7b8c9d0-e1f2-3456-7890-123456789012',
    property: mockProperties[2],
    checkIn: 'Jan 10',
    checkOut: 'Jan 14',
    guests: 6,
    totalPrice: 720,
    status: 'completed',
    createdAt: '2024-01-01',
  },
  {
    id: 'b8c9d0e1-f2a3-4567-8901-234567890123',
    property: mockProperties[3],
    checkIn: 'Feb 05',
    checkOut: 'Feb 07',
    guests: 1,
    totalPrice: 190,
    status: 'cancelled',
    createdAt: '2024-01-20',
  },
];

export const mockMessages: Message[] = [
  {
    id: 'c9d0e1f2-a3b4-5678-9012-345678901234',
    sender: 'Sarah Chen',
    avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    lastMessage: 'Hi! Just wanted to confirm your check-in time for tomorrow.',
    timestamp: '2 hours ago',
    unread: true,
  },
  {
    id: 'd0e1f2a3-b4c5-6789-0123-456789012345',
    sender: 'Mike Johnson',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
    lastMessage: 'Thanks for your stay! Please leave a review when you have a chance.',
    timestamp: '1 day ago',
    unread: false,
  },
];

export const mockReviews: Review[] = [
  {
    id: 'e1f2a3b4-c5d6-7890-1234-567890123456',
    userId: 'f2a3b4c5-d6e7-8901-2345-678901234567',
    userName: 'Alex Thompson',
    userAvatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    rating: 5,
    comment: 'Amazing place! The location was perfect and Sarah was an incredible host. Everything was exactly as described and the apartment was spotless.',
    createdAt: '2024-01-15',
    helpful: 12,
  },
  {
    id: 'a3b4c5d6-e7f8-9012-3456-789012345678',
    userId: 'b4c5d6e7-f8a9-0123-4567-890123456789',
    userName: 'Maria Garcia',
    userAvatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    rating: 4,
    comment: 'Great stay overall. The loft is modern and well-equipped. Only minor issue was some street noise at night, but nothing major.',
    createdAt: '2024-01-10',
    helpful: 8,
  },
  {
    id: 'c5d6e7f8-a9b0-1234-5678-901234567890',
    userId: 'd6e7f8a9-b0c1-2345-6789-012345678901',
    userName: 'James Wilson',
    userAvatar: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyId: 'b1c2d3e4-f5a6-7890-1234-567890abcdef',
    rating: 5,
    comment: 'Absolutely loved this beach house! Waking up to ocean views every morning was incredible. Mike was very responsive and helpful.',
    createdAt: '2024-01-20',
    helpful: 15,
  },
  {
    id: 'e7f8a9b0-c1d2-3456-7890-123456789012',
    userId: 'f8a9b0c1-d2e3-4567-8901-234567890123',
    userName: 'Sophie Chen',
    userAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyId: 'c3d4e5f6-a7b8-9012-3456-789012345678',
    rating: 4,
    comment: 'Beautiful mountain retreat! Perfect for disconnecting from city life. The cabin had everything we needed for a comfortable stay.',
    createdAt: '2024-01-12',
    helpful: 6,
  },
];