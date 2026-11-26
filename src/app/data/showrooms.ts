export interface Showroom {
  name: string;
  address: string;
  city: string;
  image: string;
  imageAlt: string;
  mapUrl: string;
}

export const SHOWROOMS: readonly Showroom[] = [
  {
    name: 'Anand Jewels — M.G. Road',
    address: '575, M.G. Road',
    city: 'Indore',
    image: '/assets/links/indore-building.jpg',
    imageAlt: 'Anand Jewels showroom in Indore',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Anand%20Jewels%2C%20575%20M.G.%20Road%2C%20Indore'
  },
  {
    name: 'Anand Jewels — DB Mall',
    address: 'DB Mall, Arera Hills',
    city: 'Bhopal',
    image: '/assets/links/bhopal.jpg',
    imageAlt: 'Anand Jewels showroom at DB Mall in Bhopal',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Anand%20Jewels%2C%20DB%20Mall%2C%20Arera%20Hills%2C%20Bhopal'
  },
  {
    name: 'Anand Jewels — Pandri',
    address: 'Pandri Road, near Atal Expressway',
    city: 'Raipur',
    image: '/assets/links/raipur-building.jpg',
    imageAlt: 'Anand Jewels showroom in Pandri, Raipur',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Anand%20Jewels%2C%20Pandri%20Road%2C%20near%20Atal%20Expressway%2C%20Raipur'
  },
  {
    name: 'EISH by Anand Jewels',
    address: 'A.B. Road',
    city: 'Indore',
    image: '/assets/links/eish-building.jpg',
    imageAlt: 'EISH by Anand Jewels showroom on A.B. Road, Indore',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=EISH%20by%20Anand%20Jewels%2C%20A.B.%20Road%2C%20Indore'
  },
  {
    name: 'Anand Jewels — Flagship',
    address: '19, Malviya Nagar',
    city: 'Bhopal',
    image: '/assets/links/bhopal-flagship-building.jpg',
    imageAlt: 'Anand Jewels flagship showroom in Malviya Nagar, Bhopal',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Anand%20Jewels%20Flagship%2C%2019%20Malviya%20Nagar%2C%20Bhopal'
  }
];

export const SHOWROOM_CITIES = [...new Set(SHOWROOMS.map((showroom) => showroom.city))];
export const SHOWROOM_PHONE = '1800 202 1266';
export const SHOWROOM_PHONE_HREF = 'tel:18002021266';
export const SHOWROOM_EMAIL = 'info@anandjewels.com';
export const SHOWROOM_HOURS = 'Monday to Sunday, 11:30 AM – 9:30 PM';
