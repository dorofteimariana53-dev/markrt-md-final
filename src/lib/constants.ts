export interface Category {
  slug: string;
  name: string;
  icon: string;
  subcategories: string[];
}

export const CATEGORIES: Category[] = [
  {
    slug: 'haine',
    name: 'Haine & Încălțăminte',
    icon: 'shirt',
    subcategories: ['Haine bărbați', 'Haine femei', 'Încălțăminte', 'Accesorii'],
  },
  {
    slug: 'electronice',
    name: 'Electronice',
    icon: 'laptop',
    subcategories: ['Calculatoare', 'TV & Audio', 'Electrocasnice', 'Foto & Video', 'Gaming'],
  },
  {
    slug: 'telefoane',
    name: 'Telefoane & Tablete',
    icon: 'smartphone',
    subcategories: ['Telefoane', 'Tablete', 'Accesorii'],
  },
  {
    slug: 'mobila',
    name: 'Mobilă & Interior',
    icon: 'sofa',
    subcategories: ['Mobilă living', 'Mobilă bucătărie', 'Dormitoare', 'Decorațiuni'],
  },
  {
    slug: 'sport',
    name: 'Sport & Hobby',
    icon: 'dumbbell',
    subcategories: ['Fitness', 'Biciclete', 'Camping'],
  },
  {
    slug: 'copii',
    name: 'Copii & Bebe',
    icon: 'baby',
    subcategories: ['Cărucioare', 'Jucării', 'Haine copii'],
  },
  {
    slug: 'beauty',
    name: 'Frumusețe & Îngrijire',
    icon: 'sparkles',
    subcategories: ['Parfumuri', 'Cosmetice', 'Îngrijire păr'],
  },
  {
    slug: 'bucatarie',
    name: 'Casă & Bucătărie',
    icon: 'utensils',
    subcategories: ['Vase', 'Electrocasnice mici', 'Textil casnic'],
  },
];

export const CITY_DISTRICTS: Record<string, string[]> = {
  Chișinău: ['Centru', 'Botanica', 'Buiucani', 'Ciocana', 'Rîșcani', 'Suburbii'],
  Bălți: ['Centru', 'Dacia', 'Olga Kobîleanskaia', 'Pământeni'],
  Cahul: ['Centru'],
  Comrat: ['Centru'],
  Orhei: ['Centru'],
  Soroca: ['Centru'],
  Ungheni: ['Centru'],
  Edineț: ['Centru'],
  Strășeni: ['Centru'],
  Hîncești: ['Centru'],
  Căușeni: ['Centru'],
  Cimișlia: ['Centru'],
  Drochia: ['Centru'],
  Florești: ['Centru'],
  Rîșcani: ['Centru'],
  Sîngerei: ['Centru'],
  'Ștefan Vodă': ['Centru'],
  Călărași: ['Centru'],
};

export const CITIES = Object.keys(CITY_DISTRICTS);

export const EUR_MDL_RATE = 19.5;

export const fmtMDL = (v: number) =>
  new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 0 }).format(v) + ' MDL';

export const fmtEUR = (v: number) =>
  '€' + new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 0 }).format(v);
