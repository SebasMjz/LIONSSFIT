/** Siluetas disponibles en el visor 3D. */
export type GarmentId = 'hoodie' | 'camiseta' | 'tank' | 'leggings' | 'shorts';

export interface GarmentDef {
  id: GarmentId;
  label: string;
  family: string;
  brand: string;
  price: number;
  productId: string;
}

export const GARMENTS: GarmentDef[] = [
  { id: 'hoodie', label: 'Hoodie Lionss Black', family: 'hoodies', brand: 'LIONSSFIT', price: 689, productId: 'p1' },
  { id: 'camiseta', label: 'Camiseta Lionss Noir', family: 'camisetas', brand: 'LIONSSFIT', price: 320, productId: 'p2' },
  { id: 'shorts', label: 'Short Golden Ash', family: 'shorts', brand: 'LIONSSFIT', price: 295, productId: 'p4' },
];
