export interface Coffee {
  id: string;
  name: string;
  origin: 'Minas Gerais' | 'São Paulo' | 'Blend';
  roast: 'light' | 'medium' | 'medium-dark' | 'dark';
  brewMethods: string[];
}

// The catalogue every sandbox starts with, in every release: 24 coffees since v1.1.
export const coffees: Coffee[] = [
  {
    id: 'cerrado-mineiro',
    name: 'Cerrado Mineiro',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['espresso', 'filter', 'french-press'],
  },
  {
    id: 'sul-de-minas',
    name: 'Sul de Minas',
    origin: 'Minas Gerais',
    roast: 'light',
    brewMethods: ['filter', 'cold-brew'],
  },
  {
    id: 'mogiana-dark',
    name: 'Mogiana Dark',
    origin: 'São Paulo',
    roast: 'dark',
    brewMethods: ['espresso', 'moka'],
  },
  {
    id: 'espresso-blend',
    name: 'Espresso Blend',
    origin: 'Blend',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'moka'],
  },
  {
    id: 'swiss-water-decaf',
    name: 'Swiss Water Decaf',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'sao-paulo-catuai',
    name: 'São Paulo Catuaí',
    origin: 'São Paulo',
    roast: 'medium',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'acai-blend',
    name: 'Açaí Blend',
    origin: 'Blend',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'cold-brew'],
  },
  {
    id: 'cafe-do-dia',
    name: 'Café do Dia',
    origin: 'Blend',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'filter', 'moka'],
  },
  {
    id: 'mantiqueira',
    name: 'Mantiqueira',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'carmo-microlot',
    name: 'Carmo de Minas Microlot',
    origin: 'Minas Gerais',
    roast: 'light',
    brewMethods: ['filter', 'cold-brew'],
  },
  {
    id: 'dark-decaf',
    name: 'Dark Roast Decaf',
    origin: 'São Paulo',
    roast: 'dark',
    brewMethods: ['espresso', 'moka'],
  },
  {
    id: 'italian-roast',
    name: 'Italian Roast',
    origin: 'Blend',
    roast: 'dark',
    brewMethods: ['espresso', 'moka'],
  },
  {
    id: 'cerrado-honey',
    name: 'Cerrado Honey',
    origin: 'Minas Gerais',
    roast: 'light',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'matas-de-minas',
    name: 'Matas de Minas',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'campo-das-vertentes',
    name: 'Campo das Vertentes',
    origin: 'Minas Gerais',
    roast: 'light',
    brewMethods: ['filter', 'cold-brew'],
  },
  {
    id: 'franca-natural',
    name: 'Franca Natural',
    origin: 'São Paulo',
    roast: 'medium',
    brewMethods: ['espresso', 'french-press'],
  },
  {
    id: 'pinhal-washed',
    name: 'Pinhal Washed',
    origin: 'São Paulo',
    roast: 'medium',
    brewMethods: ['filter'],
  },
  {
    id: 'cold-brew-blend',
    name: 'Cold Brew Blend',
    origin: 'Blend',
    roast: 'medium',
    brewMethods: ['cold-brew', 'french-press'],
  },
  {
    id: 'moka-blend',
    name: 'Moka Blend',
    origin: 'Blend',
    roast: 'dark',
    brewMethods: ['moka', 'espresso'],
  },
  {
    id: 'pocos-de-caldas',
    name: 'Poços de Caldas',
    origin: 'Minas Gerais',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'moka'],
  },
  {
    id: 'cerrado-peaberry',
    name: 'Cerrado Peaberry',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['espresso', 'filter'],
  },
  {
    id: 'mogiana-yellow-bourbon',
    name: 'Mogiana Yellow Bourbon',
    origin: 'São Paulo',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'french-press'],
  },
  {
    id: 'tres-pontas',
    name: 'Três Pontas',
    origin: 'Minas Gerais',
    roast: 'medium',
    brewMethods: ['filter', 'french-press'],
  },
  {
    id: 'cerrado-espresso',
    name: 'Cerrado Espresso',
    origin: 'Minas Gerais',
    roast: 'medium-dark',
    brewMethods: ['espresso', 'moka'],
  },
];

export function coffeesWhere(match: (coffee: Coffee) => boolean): string[] {
  return coffees.filter(match).map((coffee) => coffee.name);
}
