import { HttpClient } from '@angular/common/http';
import { loadStaticContent } from '../data/static-content';
import { CollectionAsset, CollectionCategory } from './collection-assets';

export interface PublishedCatalogue {
  pages: { category: CollectionCategory | 'All'; title: string; image: string; description: string; subtitle?: string; featureTitle?: string }[];
  products: CollectionAsset[];
}

export function loadCatalogue(http: HttpClient) {
  return loadStaticContent<PublishedCatalogue>(http, 'catalogue');
}
