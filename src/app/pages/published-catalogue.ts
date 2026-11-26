import { HttpClient } from '@angular/common/http';
import { watchPublishedContent } from '../data/published-content';
import { CollectionAsset, CollectionCategory } from './collection-assets';

export interface PublishedCatalogue {
  pages: { category: CollectionCategory | 'All'; title: string; image: string; description: string; subtitle?: string; featureTitle?: string }[];
  products: CollectionAsset[];
}

export function watchPublishedCatalogue(http: HttpClient) {
  return watchPublishedContent<PublishedCatalogue>(http, '/api/catalogue');
}
