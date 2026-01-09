export interface PropertyLocation {
  id: string;
  price: string;
  type: 'rent' | 'sale' | 'anticretic';
  bedrooms: number;
  bathrooms: number;
  area: string;
  address: string;
  location: string;
  photos: number;
  image: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
} 