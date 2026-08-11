export type EdibilityStatus = 
  | 'Edible' 
  | 'Choice Edible' 
  | 'Inedible' 
  | 'Toxic' 
  | 'Deadly';

export interface SpeciesMetadata {
  id: string;
  scientificName: string;
  commonName: string;
  edibility: EdibilityStatus;
  description: string;
  habitat: string;
  keyFeatures: string[];
  warning?: string;
  badgeColor: string;
}
