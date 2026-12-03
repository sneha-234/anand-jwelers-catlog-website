const transparentShowroomImages = new Map([
  ['indore-building', '5f8fd431c8907c81af7f587d076b6a772d3015c93a5cfc589c0e64ecd05bbb26'],
  ['raipur-building', 'e04ef2f57ddc28189e5ac3dd518f16a21d5b6f8fcc578647f1dce15ebaf7706e'],
  ['bhopal-flagship-building', 'be1f5d58f6a400170a7502ade12e5ccc0b27ec82caae0fa0beb23eeb4db99a05']
]);

export function showroomImage(image: string): string {
  for (const [name, hash] of transparentShowroomImages) {
    if (image === `/assets/links/${name}.jpg` || image === `/api/banner-images/${hash}/${name}.jpg`) {
      return `/assets/links/${name}.webp`;
    }
  }
  return image;
}
