import type { SpeciesMetadata } from '../../domain/entities/Species';

export const SPECIES_CATALOG: Record<string, SpeciesMetadata> = {
  Amanita_muscaria: {
    id: 'Amanita_muscaria',
    scientificName: 'Amanita muscaria',
    commonName: 'Fly Agaric',
    edibility: 'Toxic',
    description: 'Iconic toadstool with a bright red cap covered in distinctive white warts. Contains ibotenic acid and muscimol.',
    habitat: 'Coniferous and deciduous woodlands, forming mycorrhizal relationships with birch and pine.',
    keyFeatures: ['Bright red to orange cap', 'White pyramidal spots/warts', 'White gills', 'Distinctive ring on stipe'],
    warning: 'Toxic and psychoactive. Ingestion causes gastrointestinal distress, delirium, and hallucinations.',
    badgeColor: 'bg-red-500/20 text-red-400 border-red-500/30'
  },
  Boletus_edulis: {
    id: 'Boletus_edulis',
    scientificName: 'Boletus edulis',
    commonName: 'Porcini / Penny Bun',
    edibility: 'Choice Edible',
    description: 'Highly prized edible mushroom with a convex brown cap, thick club-shaped stalk, and spongy pore surface beneath the cap.',
    habitat: 'Deciduous and coniferous forests, often under beech, oak, and pine trees.',
    keyFeatures: ['Brown greasy cap', 'Spongy pores instead of gills (white turning yellow/green)', 'Reticulated network pattern on upper stalk'],
    warning: 'Safe choice edible, but must be distinguished from bitter or toxic boletes (e.g. Tylopilus felleus).',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Cantharellus_cibarius: {
    id: 'Cantharellus_cibarius',
    scientificName: 'Cantharellus cibarius',
    commonName: 'Golden Chanterelle',
    edibility: 'Choice Edible',
    description: 'Vibrant egg-yellow to orange mushroom with a funnel shape and blunt, ridge-like false gills extending down the stem.',
    habitat: 'Mossy hardwood and coniferous forests, often near oaks, beeches, and spruces.',
    keyFeatures: ['Fruity apricot scent', 'V-shaped ridge folds running down stipe', 'Solid white interior flesh when split'],
    warning: 'Beware of poisonous look-alikes like Omphalotus olearius (Jack-o\'-lantern) which has true blade-like gills.',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Pleurotus_ostreatus: {
    id: 'Pleurotus_ostreatus',
    scientificName: 'Pleurotus ostreatus',
    commonName: 'Pearl Oyster Mushroom',
    edibility: 'Choice Edible',
    description: 'Broad, fan or oyster-shaped cap growing in shelf-like clusters on decaying hardwood trees and logs.',
    habitat: 'Hardwood trees (especially beech and oak), growing during cool autumn and winter months.',
    keyFeatures: ['Shelf-like growth habit', 'Decurrent gills extending down short lateral stem', 'Aniseed scent'],
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Gyromitra_esculenta: {
    id: 'Gyromitra_esculenta',
    scientificName: 'Gyromitra esculenta',
    commonName: 'False Morel',
    edibility: 'Deadly',
    description: 'Brain-like, folded, reddish-brown cap. Contains gyromitrin, a volatile toxin metabolized into monomethylhydrazine (rocket fuel compound).',
    habitat: 'Sandy soils under coniferous trees in early spring.',
    keyFeatures: ['Brain-like convoluted cap', 'Irregular hollow stem', 'Red-brown tint'],
    warning: 'DEADLY POISONOUS. Can cause severe hepatic and neurological destruction.',
    badgeColor: 'bg-rose-600/30 text-rose-300 border-rose-600/50'
  },
  Agaricus_bisporus: {
    id: 'Agaricus_bisporus',
    scientificName: 'Agaricus bisporus',
    commonName: 'Button / Portobello Mushroom',
    edibility: 'Edible',
    description: 'The world\'s most widely cultivated mushroom, ranging from white button stage to mature brown Portobello stage.',
    habitat: 'Fields, grassy areas, rich composts (widely cultivated globally).',
    keyFeatures: ['Pinkish gills turning dark brown/black with age', 'Smooth round cap', 'Membranous ring on stipe'],
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Coprinus_comatus: {
    id: 'Coprinus_comatus',
    scientificName: 'Coprinus comatus',
    commonName: 'Shaggy Mane / Lawyer\'s Wig',
    edibility: 'Edible',
    description: 'Tall, cylindrical white mushroom with shaggy scales that deliquesces (turns into black ink) as it matures.',
    habitat: 'Lawns, gravel roads, disturbed ground and parks.',
    keyFeatures: ['Shaggy white cylindrical cap', 'Rapidly autodigests into black ink', 'Hollow stem with loose ring'],
    warning: 'Must be cooked immediately after picking before it liquefies into ink.',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Morchella_esculenta: {
    id: 'Morchella_esculenta',
    scientificName: 'Morchella esculenta',
    commonName: 'Yellow Morel',
    edibility: 'Choice Edible',
    description: 'Highly sought gourmet mushroom with a honeycomb-like cap featuring deep pits and ridges.',
    habitat: 'Old orchards, burned forests, river bottoms in spring.',
    keyFeatures: ['Honeycomb pitted cap', 'Entirely hollow from cap tip to base stem', 'Attachment: Cap joined directly to stem base'],
    warning: 'Must be cooked before consumption. Always verify cap is hollow inside to rule out false morels.',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Lentinula_edodes: {
    id: 'Lentinula_edodes',
    scientificName: 'Lentinula edodes',
    commonName: 'Shiitake',
    edibility: 'Choice Edible',
    description: 'Umbrella-shaped dark brown cap with white fissures. Popular East Asian culinary and medicinal mushroom.',
    habitat: 'Decaying hardwood logs (oak, chestnut, maple).',
    keyFeatures: ['Dark tan to brown cap with white fringe', 'Tough fibrous stem', 'White gills'],
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  Amanita_phalloides: {
    id: 'Amanita_phalloides',
    scientificName: 'Amanita phalloides',
    commonName: 'Death Cap',
    edibility: 'Deadly',
    description: 'Responsible for the majority of fatal mushroom poisonings worldwide. Contains lethal amatoxins that destroy liver and kidney cells.',
    habitat: 'Under broadleaved trees, especially oak and chestnut.',
    keyFeatures: ['Pale yellowish-green metallic sheen on cap', 'White persistent gills', 'Cup-like volva at base of stalk', 'Skirt-like ring'],
    warning: 'EXTREMELY DEADLY. A single mushroom contains enough toxin to kill an adult.',
    badgeColor: 'bg-red-600/30 text-red-200 border-red-500/60 font-bold'
  }
};

export const DEFAULT_SPECIES: SpeciesMetadata = {
  id: 'Unknown_species',
  scientificName: 'Fungi sp.',
  commonName: 'Unclassified Mushroom',
  edibility: 'Inedible',
  description: 'Unidentified mushroom specimen.',
  habitat: 'Various substrates.',
  keyFeatures: ['Requires expert field identification'],
  warning: 'Do not consume unknown wild mushrooms under any circumstances.',
  badgeColor: 'bg-slate-500/20 text-slate-400 border-slate-500/30'
};

export function getSpeciesMetadataFromCatalog(label: string): SpeciesMetadata {
  const normalizedKey = label.trim().replace(/\s+/g, '_');
  return SPECIES_CATALOG[normalizedKey] || {
    ...DEFAULT_SPECIES,
    id: label,
    scientificName: label.replace(/_/g, ' '),
    commonName: label.replace(/_/g, ' ')
  };
}
