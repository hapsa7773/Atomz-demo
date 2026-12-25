export type Colour = { id: string; name: string; hex: string };
export type Product = {
  id: string; name: string; price: number; category: 'tees' | 'layers' | 'bottoms';
  sizes: string[]; colours: Colour[]; blurb: string; details: string[]; tag?: 'new' | 'best';
  /** set for real photographs: the backdrop behind the picture */
  photo?: string;
};

const C = (id: string, name: string, hex: string): Colour => ({ id, name, hex });
const carbon = (hex: string) => C('carbon', 'Carbon', hex);
const tops = ['S', 'M', 'L', 'XL', 'XXL'];

// Demo products and demo prices. Replace with real ATOMZ inventory.
export const products: Product[] = [
  { id: 'jacket-colourblock', name: 'Colour-Block Zip Jacket', price: 2299, category: 'layers', sizes: tops, photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)',
    colours: [C('peach', 'Peach', '#eeb497'), C('sky', 'Sky', '#a9bdd6'), C('butter', 'Butter', '#ecd193'), C('lime', 'Lime', '#cfd6a4'), C('silver', 'Silver', '#bfc2c6')],
    blurb: 'A blue yoke over fine stripes, with a front zip and a shirt collar.',
    details: ['Front zip', 'Striped lower body and sleeves', 'Buttoned cuffs', 'Fabric details to be confirmed'] },
  { id: 'shirt-check', name: 'Check Shirt', price: 1599, category: 'layers', sizes: tops, photo: 'radial-gradient(120% 85% at 32% 22%, #d8d5cf 0%, #bdbab4 46%, #97948f 100%)',
    colours: [C('plum', 'Plum', '#4b1d5c'), C('forest', 'Forest', '#1f3b2c'), C('sand', 'Sand', '#c2a469')],
    blurb: 'A large-check button-down shirt with a point collar.',
    details: ['Button front', 'Full sleeves', 'Point collar', 'Fabric details to be confirmed'] },
  { id: 'tee-graphic', name: 'Oversized Graphic T-Shirt', price: 1499, category: 'tees', sizes: tops, tag: 'best',
    colours: [carbon('#1b1b1d'), C('chalk', 'Chalk', '#e4e1da'), C('concrete', 'Concrete', '#8b8a86')],
    blurb: 'A dropped-shoulder tee with the Element print across the chest. Cut wide through the body so it hangs straight.',
    details: ['240 GSM cotton jersey (proposed spec)', 'Screen print on front', 'Ribbed crew neck', 'Wash inside out, cold'] },
  { id: 'tee-black', name: 'Essential Black T-Shirt', price: 999, category: 'tees', sizes: tops, tag: 'best',
    colours: [carbon('#161618'), C('chalk', 'Chalk', '#e8e5de'), C('olive', 'Olive', '#575a43')],
    blurb: 'The plain one you reach for first. A regular relaxed fit with a clean rib collar and double-stitched hems.',
    details: ['200 GSM combed cotton (proposed spec)', 'Ribbed crew neck', 'Double-needle hems', 'Machine wash cold'] },
  { id: 'hoodie', name: 'Urban Streetwear Hoodie', price: 2499, category: 'layers', sizes: tops, tag: 'new',
    colours: [C('concrete', 'Concrete', '#77767a'), carbon('#1a1a1c'), C('sand', 'Sand', '#b9aa91')],
    blurb: 'Heavy fleece with a kangaroo pocket, metal-tipped drawcords and deep ribbing at the cuffs and hem.',
    details: ['380 GSM brushed fleece (proposed spec)', 'Metal drawcord tips', 'Kangaroo pocket', 'Line dry'] },
  { id: 'shirt', name: 'Premium Casual Shirt', price: 1799, category: 'layers', sizes: tops, tag: 'new',
    colours: [C('chalk', 'Chalk', '#e9e6df'), carbon('#202023'), C('slate', 'Slate', '#58626d')],
    blurb: 'A longline shirt in a soft oxford weave. Wear it buttoned on its own or open over a tee.',
    details: ['Cotton oxford (proposed spec)', 'Button placket and chest pocket', 'Curved hem', 'Warm iron'] },
  { id: 'cargo', name: 'Relaxed Fit Cargo', price: 2199, category: 'bottoms', sizes: ['28', '30', '32', '34', '36'], tag: 'best',
    colours: [C('olive', 'Olive', '#55563f'), carbon('#1c1c1d'), C('sand', 'Sand', '#a8977a')],
    blurb: 'Twill cargos with room through the thigh, flap pockets with metal snaps and a straight leg.',
    details: ['Cotton twill (proposed spec)', 'Two flap cargo pockets', 'Metal snap hardware', 'Machine wash cold'] },
  { id: 'tee-minimal', name: 'Minimal Everyday Tee', price: 1199, category: 'tees', sizes: tops, tag: 'new',
    colours: [C('chalk', 'Chalk', '#ebe8e1'), C('concrete', 'Concrete', '#9a9893'), C('clay', 'Clay', '#8d6656')],
    blurb: 'A lightweight slub tee with no print and no noise. The texture of the yarn does the work.',
    details: ['180 GSM slub cotton (proposed spec)', 'Ribbed crew neck', 'Relaxed fit', 'Machine wash cold'] },
];

export const byId = (id: string | null) => products.find((p) => p.id === id);
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export const VIEWS = [
  { id: 'front', label: 'Front' }, { id: 'side', label: 'Angle' }, { id: 'back', label: 'Back' }, { id: 'detail', label: 'Fabric detail' },
] as const;
const PHOTO_VIEWS = [{ id: 'front', label: 'This colour' }, { id: 'all', label: 'All colours' }] as const;
export const viewsOf = (p: Product) => (p.photo ? PHOTO_VIEWS : VIEWS);
export const shot = (id: string, colour: string, view = 'front') => `img/p/${id}-${colour}-${view}.webp`;
