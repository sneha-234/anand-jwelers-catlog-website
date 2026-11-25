import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CollectionCategory, collectionAssets } from './collection-assets';

interface CategoryDetails {
  name: CollectionCategory;
}

@Component({
  selector: 'aj-category-page',
  templateUrl: './category.html'
})
export class CategoryPage {
  protected readonly category = inject(ActivatedRoute).snapshot.data['category'] as CategoryDetails;
  protected readonly images = collectionAssets.filter((asset) => asset.category === this.category.name);
  protected readonly featuredImage = this.images[0];
  protected readonly galleryImages = this.images.slice(1);
}
