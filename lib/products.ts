export type Colour = { id: string; name: string; hex: string };
export type Product = {
  id: string; name: string; price: number; category: 'tees' | 'hoodies' | 'lowers' | 'shirts' | 'jackets';
  sizes: string[]; colours: Colour[]; blurb: string; details: string[]; tag?: 'new' | 'best';
  /** set for real photographs: the backdrop behind the picture */
  photo?: string;
  /** front view is a cut-out from a single photograph */
  cutout?: boolean;
};

const C = (id: string, name: string, hex: string): Colour => ({ id, name, hex });
const carbon = (hex: string) => C('carbon', 'Carbon', hex);
const tops = ['S', 'M', 'L', 'XL', 'XXL'];
const waist = ['28', '30', '32', '34', '36'];

const studio = 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)';

// Demo products and demo prices. Replace with real ATOMZ inventory.
export const products: Product[] = [
  { id: 'hoodie-eye-brown', name: 'Eye Graphic Hoodie, Brown', price: 2499, category: 'hoodies', sizes: tops, tag: 'new', photo: studio, cutout: true,
    colours: [C('brown', 'Brown', '#6b3d1d')],
    blurb: 'A brown and white raglan hoodie with a large eye print.',
    details: ['Front print', 'Drawcord hood', 'Contrast sleeves', 'Demo name and price; fabric to be confirmed'] },
  { id: 'jacket-tan', name: 'Panel Windbreaker, Brown', price: 2999, category: 'jackets', sizes: tops, tag: 'new', photo: studio, cutout: true,
    colours: [C('brown', 'Brown', '#5a3d38')],
    blurb: 'A brown and tan panelled windbreaker with a zip front.',
    details: ['Front zip', 'Two zip pockets', 'Stand collar', 'Demo name and price; fabric to be confirmed'] },
  { id: 'lower-brown', name: 'Cargo Sweatpants, Chocolate', price: 2199, category: 'lowers', sizes: waist, tag: 'new', photo: studio, cutout: true,
    colours: [C('chocolate', 'Chocolate', '#4a261c')],
    blurb: 'Wide cargo sweatpants with a drawcord waist.',
    details: ['Drawcord waist', 'Cargo pockets', 'Straight wide leg', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-camel', name: 'Pullover Hoodie, Camel', price: 1999, category: 'hoodies', sizes: tops, tag: 'best', photo: studio, cutout: true,
    colours: [C('camel', 'Camel', '#98683d')],
    blurb: 'A plain camel pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-tan', name: 'Pullover Hoodie, Sand', price: 1999, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('sand', 'Sand', '#b89570')],
    blurb: 'A plain sand pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-grey', name: 'Pullover Hoodie, Grey', price: 1999, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('concrete', 'Concrete', '#8b8a86')],
    blurb: 'A plain grey pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-olive', name: 'Pullover Hoodie, Olive', price: 1999, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('olive', 'Olive', '#5d6b55')],
    blurb: 'A plain olive pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-offwhite', name: 'Pullover Hoodie, Off-White', price: 1999, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('chalk', 'Chalk', '#ece8de')],
    blurb: 'A plain off-white pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-red', name: 'Pullover Hoodie, Red', price: 1999, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('red', 'Red', '#bd1020')],
    blurb: 'A plain red pullover hoodie.',
    details: ['Drawcord hood', 'Kangaroo pocket', 'Ribbed cuffs', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-eye-red', name: 'Eye Graphic Hoodie, Red', price: 2499, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('red', 'Red', '#b30f1c')],
    blurb: 'A red and white raglan hoodie with a large eye print.',
    details: ['Front print', 'Drawcord hood', 'Contrast sleeves', 'Demo name and price; fabric to be confirmed'] },
  { id: 'hoodie-eye-cream', name: 'Eye Graphic Hoodie, Cream', price: 2499, category: 'hoodies', sizes: tops, photo: studio, cutout: true,
    colours: [C('cream', 'Cream', '#ebe3d4')],
    blurb: 'A cream and black raglan hoodie with a large eye print.',
    details: ['Front print', 'Drawcord hood', 'Contrast sleeves', 'Demo name and price; fabric to be confirmed'] },
  { id: 'jacket-navy', name: 'Track Jacket, Navy and White', price: 2799, category: 'jackets', sizes: tops, photo: studio, cutout: true,
    colours: [C('navy', 'Navy', '#14275a')],
    blurb: 'A navy and white panelled track jacket.',
    details: ['Front zip', 'Two zip pockets', 'Stand collar', 'Demo name and price; fabric to be confirmed'] },
  { id: 'jacket-colourblock', name: 'Colour-Block Zip Jacket', price: 2299, category: 'jackets', sizes: tops, photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)',
    colours: [C('peach', 'Peach', '#eeb497'), C('sky', 'Sky', '#a9bdd6'), C('butter', 'Butter', '#ecd193'), C('lime', 'Lime', '#cfd6a4'), C('silver', 'Silver', '#bfc2c6')],
    blurb: 'A blue yoke over fine stripes, with a front zip and a shirt collar.',
    details: ['Front zip', 'Striped lower body and sleeves', 'Buttoned cuffs', 'Fabric details to be confirmed'] },
  { id: 'shirt-check', name: 'Check Shirt', price: 1599, category: 'shirts', sizes: tops, photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)',
    colours: [C('plum', 'Plum', '#4b1d5c'), C('forest', 'Forest', '#1f3b2c'), C('sand', 'Sand', '#c2a469')],
    blurb: 'A large-check button-down shirt with a point collar.',
    details: ['Button front', 'Full sleeves', 'Point collar', 'Fabric details to be confirmed'] },
  { id: 'tee-graphic', name: 'Oversized Graphic T-Shirt', price: 1499, category: 'tees', sizes: tops, tag: 'best', photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)', cutout: true,
    colours: [carbon('#161616')],
    blurb: 'A black tee with a flame print rising from the hem.',
    details: ['Flame print', 'Crew neck', 'Half sleeves', 'Fabric details to be confirmed'] },
  { id: 'tee-black', name: 'Essential Black T-Shirt', price: 999, category: 'tees', sizes: tops, tag: 'best', photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)', cutout: true,
    colours: [carbon('#1a1a1a')],
    blurb: 'A black tee with a large graphic print on the back.',
    details: ['Graphic back print', 'Crew neck', 'Half sleeves', 'Fabric details to be confirmed'] },
  { id: 'tee-minimal', name: 'Minimal Everyday Tee', price: 1199, category: 'tees', sizes: tops, tag: 'new', photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)', cutout: true,
    colours: [C('green', 'Green', '#14684a')],
    blurb: 'A green and black mesh jersey with a number print.',
    details: ['V neck', 'Number print', 'Half sleeves', 'Fabric details to be confirmed'] },
];

export const byId = (id: string | null) => products.find((p) => p.id === id);
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export const VIEWS = [
  { id: 'front', label: 'Front' }, { id: 'side', label: 'Angle' }, { id: 'back', label: 'Back' }, { id: 'detail', label: 'Fabric detail' },
] as const;
const PHOTO_VIEWS = [{ id: 'front', label: 'This colour' }, { id: 'all', label: 'All colours' }] as const;
const ONE_VIEWS = [{ id: 'front', label: 'Cut-out' }, { id: 'all', label: 'Store photo' }] as const;
export const viewsOf = (p: Product) => (p.cutout ? ONE_VIEWS : p.photo ? PHOTO_VIEWS : VIEWS);
export const shot = (id: string, colour: string, view = 'front') => `img/p/${id}-${colour}-${view}.webp`;
