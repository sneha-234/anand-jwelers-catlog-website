import { Component, DestroyRef, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CollectionAsset, CollectionCategory, ProductSpecifications, collectionAssets } from './collection-assets';

const sampleSpecifications: Record<CollectionCategory, Required<ProductSpecifications>> = {
  Diamond: { metal: 'Gold', purity: '18K', grossWeight: '12.40 g', netWeight: '12.10 g', stoneDetails: 'Diamonds, 1.50 ct total' },
  Polki: { metal: 'Gold', purity: '22K', grossWeight: '36.80 g', netWeight: '29.40 g', stoneDetails: 'Uncut diamonds and pearls' },
  Gold: { metal: 'Yellow gold', purity: '22K', grossWeight: '10.50 g', netWeight: '10.50 g', stoneDetails: 'Plain gold' }
};

@Component({
  selector: 'aj-product-detail-page',
  imports: [RouterLink],
  templateUrl: './product-detail.html'
})
export class ProductDetailPage implements OnInit {
  protected readonly product = signal<CollectionAsset | null>(null);
  protected readonly selectedImageIndex = signal(0);
  protected readonly galleryImages = computed(() => {
    const product = this.product();
    return product ? [{ image: product.image, alt: product.alt }, ...(product.gallery ?? [])] : [];
  });
  protected readonly activeImage = computed(() => this.galleryImages()[this.selectedImageIndex()] ?? null);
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

    const sameType = collectionAssets.filter(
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
      ...collectionAssets.filter(
        (asset) => asset.slug !== product.slug && asset.category === product.category && !sameType.includes(asset)
      )
    ].slice(0, 3);
  });

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  @ViewChild('imageZoomDialog') private imageZoomDialog?: ElementRef<HTMLDialogElement>;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      this.product.set(collectionAssets.find((asset) => asset.slug === slug) ?? null);
      this.selectedImageIndex.set(0);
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
