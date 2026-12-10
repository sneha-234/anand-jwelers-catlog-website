const showroomImageReplacements = [
  ['indore-building', '5f8fd431c8907c81af7f587d076b6a772d3015c93a5cfc589c0e64ecd05bbb26', 'indore-building.webp'],
  ['raipur-building', 'e04ef2f57ddc28189e5ac3dd518f16a21d5b6f8fcc578647f1dce15ebaf7706e', 'raipur-building.webp'],
  ['bhopal', '7b1c2614eaae35ef6f0a6a922339444012b86bc9679581d06f5ce008a88b451c', 'db-mall-showroom-transparent.png'],
  ['bhopal-flagship-building', 'be1f5d58f6a400170a7502ade12e5ccc0b27ec82caae0fa0beb23eeb4db99a05', 'malviya-nagar-showroom.jpeg']
];

export function showroomImage(image: string, placement: 'store-locator' | 'journey' = 'store-locator'): string {
  for (const [name, hash, replacement] of showroomImageReplacements) {
    if (image === `/assets/links/${name}.jpg` || image === `/api/banner-images/${hash}/${name}.jpg`) {
      if (placement === 'journey' && name === 'bhopal-flagship-building') {
        return '/assets/links/bhopal-flagship-building.webp';
      }
      return `/assets/links/${replacement}`;
    }
  }
  return image;
}
