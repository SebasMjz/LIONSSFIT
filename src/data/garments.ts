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
  { id: 'hoodie', label: 'Hoodie Apex', family: 'hoodies', brand: 'Gymshark', price: 689, productId: 'p1' },
  { id: 'camiseta', label: 'Camiseta Motion', family: 'camisetas', brand: 'Gymshark', price: 295, productId: 'p4' },
  { id: 'tank', label: 'Tanque Power Cut', family: 'tanques', brand: 'Gymshark', price: 340, productId: 'p3' },
  { id: 'leggings', label: 'Leggings Vital', family: 'leggings', brand: 'Dfyne', price: 460, productId: 'p9' },
  { id: 'shorts', label: 'Shorts Street Lift', family: 'shorts', brand: 'Dfyne', price: 380, productId: 'p13' },
];
