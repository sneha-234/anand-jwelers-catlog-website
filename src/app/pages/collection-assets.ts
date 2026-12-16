export type CollectionCategory = 'Diamond' | 'Polki' | 'Gold';
export type CollectionSubcategory = 'Necklaces' | 'Earrings' | 'Rings' | 'Bracelets' | 'Bangles' | 'Jewellery Sets';

export interface CollectionGalleryImage {
  image: string;
  alt: string;
}

export interface ProductSpecifications {
  metal?: string;
  purity?: string;
  grossWeight?: string;
  netWeight?: string;
  stoneDetails?: string;
}

export interface CollectionAsset {
  slug: string;
  category: CollectionCategory;
  originalCategory?: CollectionCategory;
  image: string;
  alt: string;
  subcategory?: CollectionSubcategory;
  gallery?: CollectionGalleryImage[];
  videoUrl?: string;
  specifications?: ProductSpecifications;
  hallmarkCertificateInfo?: string;
}

export const collectionSubcategories: Array<{ label: CollectionSubcategory; slug: string }> = [
  { label: 'Necklaces', slug: 'necklaces' },
  { label: 'Earrings', slug: 'earrings' },
  { label: 'Rings', slug: 'rings' },
  { label: 'Bracelets', slug: 'bracelets' },
  { label: 'Bangles', slug: 'bangles' },
  { label: 'Jewellery Sets', slug: 'jewellery-sets' }
];

export const collectionAssets: CollectionAsset[] = [
  { slug: 'diamond-necklace', category: 'Diamond', subcategory: 'Necklaces', image: '/assets/links/diamond-naclace.jpg', alt: 'Diamond necklace' },
  { slug: 'polki-necklace-pearls-gemstones', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/visual-polki.jpg', alt: 'Polki necklace with pearls and gemstones' },
  { slug: 'gold-bracelet-and-ring', category: 'Gold', image: '/assets/links/3-99-gold-jewllery.jpg', alt: 'Gold bracelet and ring' },
  { slug: 'rose-gold-emerald-teardrop-earrings', category: 'Diamond', subcategory: 'Earrings', image: '/assets/links/rose-gold-emerald-pav-teardrop-earrings.jpg', alt: 'Rose gold emerald pavé teardrop earrings' },
  { slug: 'traditional-polki-necklace-pearls', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/haar.jpg', alt: 'Traditional Polki necklace with pearls and gemstones' },
  { slug: 'gold-bangles-display-stand', category: 'Gold', subcategory: 'Bangles', image: '/assets/links/ed42e456-7f19-49cb-87c3-5dc67ec62e69.jpg', alt: 'Gold bangles on a display stand' },
  { slug: 'diamond-ring-red-display', category: 'Diamond', subcategory: 'Rings', image: '/assets/links/839ff0e6-8d74-4b73-a6df-1f56984e6304.jpg', alt: 'Diamond ring on a red display' },
  { slug: 'antique-ranihar-necklace', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/ranihar-antique-copy.jpg', alt: 'Antique Ranihar necklace' },
  { slug: 'traditional-gold-bangles', category: 'Gold', subcategory: 'Bangles', image: '/assets/links/bengal-red-background-copy.jpg', alt: 'Traditional gold bangles' },
  { slug: 'diamond-and-gold-earrings', category: 'Diamond', subcategory: 'Earrings', image: '/assets/links/2nd-visual-copy.jpg', alt: 'Diamond and gold earrings on a red display' },
  { slug: 'statement-necklace-dark-red', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/adv-3.jpg', alt: 'Statement necklace on dark red fabric' },
  { slug: 'gold-earrings-coloured-stones', category: 'Gold', subcategory: 'Earrings', image: '/assets/links/dd85b724-3fcb-4d23-ae03-a4c7bf715522.jpg', alt: 'Gold earrings with coloured stones' },
  { slug: 'diamond-necklace-floral-details', category: 'Diamond', subcategory: 'Necklaces', image: '/assets/links/rakhi-post-corusal-2.jpg', alt: 'Diamond necklace with floral details' },
  { slug: 'traditional-gemstone-necklace', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/img-4022.jpg', alt: 'Traditional gemstone necklace' },
  { slug: 'jewellery-red-outfit', category: 'Gold', image: '/assets/links/973689c0-7ce1-4346-82a0-9230694e5f3e-copy.jpg', alt: 'Jewellery worn with a red outfit' },
  { slug: 'diamond-jewellery-set', category: 'Diamond', subcategory: 'Jewellery Sets', image: '/assets/links/rakhi-post-corusal-3.jpg', alt: 'Diamond jewellery set on a red display' },
  { slug: 'traditional-gemstone-necklace-set', category: 'Polki', subcategory: 'Jewellery Sets', image: '/assets/links/img-4023.jpg', alt: 'Traditional necklace set with gemstone details' },
  { slug: 'diamond-necklace-red-display', category: 'Diamond', subcategory: 'Necklaces', image: '/assets/links/rakhi-post-corusal-4.jpg', alt: 'Diamond necklace on a red display' },
  { slug: 'traditional-necklace-red-fabric', category: 'Polki', subcategory: 'Necklaces', image: '/assets/links/magnific-enhance-and-upscale-this-exact-img1-photograph-to-57855.jpg', alt: 'Traditional necklace on red fabric' },
  { slug: 'diamond-necklace-burgundy', category: 'Diamond', subcategory: 'Necklaces', image: '/assets/links/diamond-image-copy.jpg', alt: 'Diamond necklace on a burgundy background' }
];
