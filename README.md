# ATOMZ — proposed store experience

Next.js + TypeScript, Tailwind CSS, Three.js with React Three Fiber, GSAP ScrollTrigger, Zustand.

## Run

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # static site in ./out

Deploys to Vercel as it is (import the repository, no settings needed).

## Where things are

| What | File |
| --- | --- |
| Products, prices, sizes, colours | `lib/products.ts` |
| Cart state (saved in the browser) | `lib/store.ts` |
| 3D showroom, camera path, wind | `components/three/Showroom.tsx` |
| Sliding hanger rail | `components/Rail.tsx` |
| Product view, quick view, cart drawer | `components/Overlays.tsx` |
| Other sections and footer | `components/Sections.tsx` |

## Replacing the demo imagery

Product images are 3D renders of cloth-simulated garments, not photographs.
To use real photography, put transparent-background images (4:5) in `public/img/p/`
named `<product id>-<colour id>-<front|side|back|detail>.webp`.

`asset-source/` holds the Blender (Python `bpy`) scripts that made the garments,
renders and `.glb` models.

## Demo only

Products, prices, fabric specs, best-seller ranking and brand story are placeholders.
Checkout, newsletter and Instagram are not connected to any service.
