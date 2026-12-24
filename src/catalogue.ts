export interface Coffee {
  id: string;
  name: string;
  origin: 'Minas Gerais' | 'São Paulo' | 'Blend';
  roast: 'light' | 'medium' | 'medium-dark' | 'dark';
  brewMethods: string[];
}

// The v1.0 seed, as listed in the test basis.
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
];

export function coffeesWhere(match: (coffee: Coffee) => boolean): string[] {
  return coffees.filter(match).map((coffee) => coffee.name);
}
