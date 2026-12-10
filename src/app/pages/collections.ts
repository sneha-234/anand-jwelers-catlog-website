import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import {
  CollectionCategory,
  CollectionSubcategory,
  collectionSubcategories
} from './collection-assets';
import { PublishedCatalogue, loadCatalogue } from './published-catalogue';

type CategoryFilter = CollectionCategory | 'All';
type CollectionSort = 'featured' | 'name-asc' | 'name-desc';

const COLLECTION_CATEGORIES: CollectionCategory[] = ['Diamond', 'Polki', 'Gold'];
const PRODUCTS_PER_PAGE = 8;
function isCollectionCategory(value: unknown): value is CollectionCategory {
  return typeof value === 'string' && COLLECTION_CATEGORIES.some((category) => category === value);
}

@Component({
  selector: 'aj-collections-page',
  imports: [AnandWordmarkPipe, ContentLoader, RouterLink],
  templateUrl: './collections.html'
})
export class CollectionsPage implements OnInit {
  protected readonly catalogue = signal<PublishedCatalogue | null>(null);
  protected readonly unavailable = signal(false);
  protected readonly selectedCategory = signal<CategoryFilter>('All');
  protected readonly banner = computed(() =>
    this.catalogue()?.pages.find((page) => page.category === this.selectedCategory())
  );
  protected readonly headingBanner = computed(() =>
    this.showProductGrid ? this.banner() : this.catalogue()?.pages.find((page) => page.category === 'All')
  );
  protected readonly collectionFeatures = computed(() => {
    const pages = this.catalogue()?.pages ?? [];
    return COLLECTION_CATEGORIES.flatMap((category) => {
      const page = pages.find((item) => item.category === category);
      if (!page) return [];
      const image = category === 'Diamond' &&
        (page.image === '/assets/site/hero/hero-slide-2.webp' ||
          page.image === '/api/banner-images/d679ad8efafe9ff89f78f63ebf4b2df78ce577e9f454699df1fabb3fa8a36633/hero-slide-2.webp')
        ? '/assets/links/diamond-image-copy.jpg'
        : page.image;
      return [{ ...page, category, image }];
    });
  });
  protected readonly artboardPieces = computed(() => {
    const category = this.selectedCategory();
    if (category === 'All' || this.selectedSubcategory()) return [];
    const products = this.catalogue()?.products ?? [];
    const selectedSlugs = this.banner()?.gallerySlugs?.split(',').map((slug) => slug.trim()).filter(Boolean) ?? [];
    const gallerySlugs = category === 'Polki' && products.some((item) => item.slug === 'traditional-necklace-red-fabric')
      ? selectedSlugs.map((slug) => slug === 'polki-necklace-pearls-gemstones' ? 'traditional-necklace-red-fabric' : slug)
      : selectedSlugs;
    return [...new Set(gallerySlugs)].flatMap((slug) => {
      const product = products.find((item) => item.slug === slug);
      return product ? [product] : [];
    });
  });
  protected readonly selectedSubcategory = signal<CollectionSubcategory | null>(null);
  protected readonly selectedSubcategorySlug = computed(
    () => collectionSubcategories.find((item) => item.label === this.selectedSubcategory())?.slug ?? null
  );
  protected readonly sortOrder = signal<CollectionSort>('featured');
  protected readonly currentPage = signal(1);
  protected readonly subcategoryOptions = computed(() => {
    const category = this.selectedCategory();
    const categoryAssets = (this.catalogue()?.products ?? []).filter((asset) => category === 'All' || asset.category === category);
    return collectionSubcategories.filter((subcategory) =>
      categoryAssets.some((asset) => asset.subcategory === subcategory.label)
    );
  });
  protected readonly filteredAssets = computed(() => {
    const category = this.selectedCategory();
    const subcategory = this.selectedSubcategory();
    const products = (this.catalogue()?.products ?? []).filter(
      (asset) =>
        (category === 'All' || asset.category === category) &&
        (subcategory === null || asset.subcategory === subcategory)
    );
    const sortOrder = this.sortOrder();

    if (sortOrder === 'name-asc') {
      return [...products].sort((first, second) => first.alt.localeCompare(second.alt));
    }
    if (sortOrder === 'name-desc') {
      return [...products].sort((first, second) => second.alt.localeCompare(first.alt));
    }
    return products;
  });
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filteredAssets().length / PRODUCTS_PER_PAGE)));
  protected readonly visibleAssets = computed(() => {
    const start = (this.currentPage() - 1) * PRODUCTS_PER_PAGE;
    return this.filteredAssets().slice(start, start + PRODUCTS_PER_PAGE);
  });
  protected readonly pageNumbers = computed(() => Array.from({ length: this.pageCount() }, (_value, index) => index + 1));
  protected readonly heading = computed(() => {
    const category = this.selectedCategory();
    const subcategory = this.selectedSubcategory();
    if (subcategory) {
      return category === 'All' ? subcategory : `${category} ${subcategory}`;
    }
    return this.headingBanner()?.title ?? (this.showProductGrid && category !== 'All' ? `${category} Jewellery` : 'Our Collection');
  });

  private readonly route = inject(ActivatedRoute);
  protected readonly showProductGrid = this.route.snapshot.paramMap.has('category');
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  ngOnInit(): void {
    loadCatalogue(this.http)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((catalogue) => {
        this.unavailable.set(!catalogue && !this.catalogue());
        if (catalogue) {
          this.catalogue.set(catalogue);
          this.currentPage.update((page) => Math.min(page, this.pageCount()));
        }
      });

    combineLatest([this.route.paramMap, this.route.data])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, data]) => {
        const routeCategory = data['category']?.name;
        const parameterCategory = params.get('category');
        const category = isCollectionCategory(routeCategory)
          ? routeCategory
          : COLLECTION_CATEGORIES.find((item) => item.toLowerCase() === parameterCategory?.toLowerCase()) ?? 'All';
        const subcategorySlug = params.get('subcategory');
        const subcategory = collectionSubcategories.find((item) => item.slug === subcategorySlug)?.label ?? null;

        this.selectedCategory.set(category);
        this.selectedSubcategory.set(subcategory);
        this.currentPage.set(1);
      });
  }

  protected categoryRoute(category: CategoryFilter): string {
    return category === 'All' ? '/collections' : `/${category.toLowerCase()}`;
  }

  protected productRoute(slug: string): string[] {
    return ['/product', slug];
  }

  protected diamondFeatureParagraphs(description: string): string[] {
    return description.split(/\r?\n\s*(?=From understated everyday pieces)/);
  }

  protected onSubcategoryChange(event: Event): void {
    const category = this.selectedCategory();
    if (category === 'All') {
      return;
    }

    const slug = (event.target as HTMLSelectElement).value;
    if (!slug) {
      void this.router.navigate(['/collections', category.toLowerCase()]);
      return;
    }

    if (collectionSubcategories.some((subcategory) => subcategory.slug === slug)) {
      void this.router.navigate(['/collections', category.toLowerCase(), slug]);
    }
  }

  protected onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'featured' || value === 'name-asc' || value === 'name-desc') {
      this.sortOrder.set(value);
      this.currentPage.set(1);
    }
  }

  protected goToPage(page: number): void {
    if (page >= 1 && page <= this.pageCount()) {
      this.currentPage.set(page);
    }
  }
}
