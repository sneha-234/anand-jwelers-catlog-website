import { AnandWordmarkPipe } from '../anand-wordmark.pipe';
import { HttpClient } from '@angular/common/http';
import { ContentLoader } from '../content-loader';
import { Component, DestroyRef, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CollectionAsset, CollectionCategory, ProductSpecifications } from './collection-assets';
import { loadCatalogue } from './published-catalogue';

const sampleSpecifications: Record<CollectionCategory, Required<ProductSpecifications>> = {
  Diamond: { metal: 'Gold', purity: '18K', grossWeight: '12.40 g', netWeight: '12.10 g', stoneDetails: 'Diamonds, 1.50 ct total' },
  Polki: { metal: 'Gold', purity: '22K', grossWeight: '36.80 g', netWeight: '29.40 g', stoneDetails: 'Uncut diamonds and pearls' },
  Gold: { metal: 'Yellow gold', purity: '22K', grossWeight: '10.50 g', netWeight: '10.50 g', stoneDetails: 'Plain gold' }
};

@Component({
  selector: 'aj-product-detail-page',
  imports: [AnandWordmarkPipe, ContentLoader, RouterLink],
  templateUrl: './product-detail.html'
})
export class ProductDetailPage implements OnInit {
  private readonly products = signal<CollectionAsset[] | null>(null);
  private readonly slug = signal<string | null>(null);
  protected readonly product = computed(() => this.products()?.find((item) => item.slug === this.slug()) ?? null);
  protected readonly loading = computed(() => this.products() === null);
  protected readonly unavailable = signal(false);
  protected readonly selectedImageIndex = signal(0);
  protected readonly galleryImages = computed(() => {
    const product = this.product();
    return product ? [{ image: product.image, alt: product.alt }, ...(product.gallery ?? [])] : [];
  });
  protected readonly activeImage = computed(() => this.galleryImages()[this.selectedImageIndex()] ?? this.galleryImages()[0] ?? null);
  protected previewImage(source: string): string {
    if (source === '/assets/links/diamond-naclace.jpg' ||
        source === '/api/banner-images/32945b38023adc359f3196f32a6418f07f0bc11b6ec0e6d6ce9b20b54896952e/diamond-naclace.jpg') {
      return '/assets/links/diamond-necklace-centered.png';
    }
    return source;
  }

  protected readonly specifications = computed(() => {
    const product = this.product();
    if (!product) {
      return [];
    }

    const fields = {
      metal: 'Metal',
      purity: 'Purity',
      grossWeight: 'Gross weight',
      netWeight: 'Net weight',
      stoneDetails: 'Stone details'
    };
    return (Object.keys(fields) as Array<keyof ProductSpecifications>).map((field) => {
      const value = product.specifications?.[field];
      return {
        label: fields[field],
        value: value ?? sampleSpecifications[product.category][field],
        isSample: value == null
      };
    });
  });
  protected readonly similarProducts = computed(() => {
    const product = this.product();
    if (!product) {
      return [];
    }

    const products = this.products() ?? [];
    const sameType = products.filter(
      (asset) =>
        asset.slug !== product.slug &&
        asset.category === product.category &&
        (!product.subcategory || asset.subcategory === product.subcategory)
    );
    if (sameType.length >= 3 || !product.subcategory) {
      return sameType.slice(0, 3);
    }

    return [
      ...sameType,
      ...products.filter(
        (asset) => asset.slug !== product.slug && asset.category === product.category && !sameType.includes(asset)
      )
    ].slice(0, 3);
  });

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);
  @ViewChild('imageZoomDialog') private imageZoomDialog?: ElementRef<HTMLDialogElement>;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      this.slug.set(slug);
      this.selectedImageIndex.set(0);
    });
    loadCatalogue(this.http)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((catalogue) => {
        this.unavailable.set(!catalogue && !this.products());
        if (catalogue) this.products.set(catalogue.products);
      });
  }

  protected selectImage(index: number): void {
    if (index >= 0 && index < this.galleryImages().length) {
      this.selectedImageIndex.set(index);
    }
  }

  protected openImageZoom(): void {
    if (this.activeImage()) {
      this.imageZoomDialog?.nativeElement.showModal();
    }
  }

  protected closeImageZoom(): void {
    this.imageZoomDialog?.nativeElement.close();
  }

  protected closeImageZoomOnBackdrop(event: MouseEvent): void {
    if (event.target === this.imageZoomDialog?.nativeElement) {
      this.closeImageZoom();
    }
  }
}
