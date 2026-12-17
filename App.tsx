/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Scissors, Upload, X } from 'lucide-react';
import AtelierSongPlayer from './components/AtelierSongPlayer';

type CategoryKey = 'all' | 'outerwear' | 'tops' | 'sets';
type MaterialKey = 'denim' | 'shirt' | 'tee' | 'knit' | 'silk' | 'coat';
type OrderStage = 'Awaiting Garments' | 'In Tailoring' | 'Quality Check' | 'Shipped';

interface CatalogItem {
  id: string;
  name: string;
  cat: Exclude<CategoryKey, 'all'>;
  catLabel: string;
  price: number;
  req: string;
  desc: string;
  imageUrl: string;
}

interface AdvisorIdea {
  name: string;
  price: number;
  fit: string;
  tags: string[];
  notes: string;
}

interface ScrapPhoto {
  name: string;
  thumbUrl: string;
  hex: string;
  tone: string;
  texture: string;
}

interface RemakeOrder {
  id: string;
  style: string;
  old: string;
  total: number;
  stage: OrderStage;
  date: string;
  thumbs: string[];
}

const CATALOG: CatalogItem[] = [
  {
    id: 'c1',
    name: 'Sashiko Denim Chore Jacket',
    cat: 'outerwear',
    catLabel: 'Outerwear',
    price: 118,
    req: '2 pairs old jeans',
    desc: 'Boxy four-pocket workwear jacket with reinforced contrast topstitching.',
    imageUrl: '/src/assets/images/cartoon_green_denim_jacket_1797489460940.jpg',
  },
  {
    id: 'c2',
    name: 'Poplin Wrap Top & Skirt',
    cat: 'sets',
    catLabel: 'Sets & Bags',
    price: 105,
    req: '2–3 dress shirts',
    desc: 'Tailored tie-waist wrap blouse paired with an asymmetric pleated midi.',
    imageUrl: '/src/assets/images/cartoon_green_poplin_set_1797489462228.jpg',
  },
  {
    id: 'c3',
    name: 'Colour-Block Wool Cardigan',
    cat: 'outerwear',
    catLabel: 'Outerwear',
    price: 112,
    req: '2 knit sweaters',
    desc: 'Cropped heritage cardigan spliced from mismatched wool jumpers.',
    imageUrl: '/src/assets/images/cartoon_green_wool_cardigan_1797489462354.jpg',
  },
  {
    id: 'c4',
    name: 'Panelled Jersey Corset',
    cat: 'tops',
    catLabel: 'Tops',
    price: 84,
    req: '2–3 cotton tees',
    desc: 'Contoured architectural bustier sewn from faded graphic t-shirts.',
    imageUrl: '/src/assets/images/cartoon_green_jersey_corset_1797489462196.jpg',
  },
  {
    id: 'c5',
    name: 'Quilted Trench Vest & Tote',
    cat: 'sets',
    catLabel: 'Sets & Bags',
    price: 128,
    req: '1 trench coat',
    desc: 'Diamond-quilted utility gilet with matching everyday carryall bag.',
    imageUrl: '/src/assets/images/cartoon_green_trench_vest_tote_1797489462771.jpg',
  },
  {
    id: 'c6',
    name: 'Pleated Sari Resort Co-ord',
    cat: 'sets',
    catLabel: 'Sets & Bags',
    price: 115,
    req: '1 heirloom saree',
    desc: 'Wide-leg drape trousers and tailored open-collar resort shirt.',
    imageUrl: '/src/assets/images/cartoon_green_sari_coord_1797489463185.jpg',
  },
];

const MATERIAL_OPTIONS: { value: MaterialKey; label: string }[] = [
  { value: 'denim', label: 'Old Denim / Jeans' },
  { value: 'shirt', label: 'Oversized Cotton / Linen Shirts' },
  { value: 'tee', label: 'Vintage Jersey / Graphic Tees' },
  { value: 'knit', label: 'Wool / Cable-Knit Sweaters' },
  { value: 'silk', label: 'Heirloom Sari / Silk / Drape' },
  { value: 'coat', label: 'Heavy Trench / Blazer / Canvas' },
];

const ADVISOR_IDEAS: Record<MaterialKey, AdvisorIdea[]> = {
  denim: [
    {
      name: 'Cropped Utility Moto Vest',
      price: 96,
      fit: 'Boxy Cropped',
      tags: ['streetwear', 'cropped', 'workwear'],
      notes: 'Uses sturdy leg panels for the torso and repurposes back pockets as chest pouches.',
    },
    {
      name: 'Patchwork Bucket & Crossbody Set',
      price: 78,
      fit: 'Relaxed Oversized',
      tags: ['bag', 'patchwork', 'small-scraps'],
      notes: 'Alternates faded and dark denim strips with double-felled utility straps.',
    },
    {
      name: 'Wide-Leg Carpenter Culottes',
      price: 108,
      fit: 'Relaxed Oversized',
      tags: ['streetwear', 'summer'],
      notes: 'Splices two jeans together using contrast side gussets for an airy wide drape.',
    },
    {
      name: 'Paneled Sashiko Chore Shirt',
      price: 114,
      fit: 'Tailored Classic',
      tags: ['workwear', 'patchwork'],
      notes: 'Combines mismatched indigo scraps across shoulder yokes with contrast topstitching.',
    },
  ],
  shirt: [
    {
      name: 'Tie-Back Poplin Bustier & Shorts',
      price: 94,
      fit: 'Tailored Classic',
      tags: ['summer', 'cropped'],
      notes: 'Converts front button plackets into a structured bodice and uses sleeves for shorts.',
    },
    {
      name: 'Asymmetric Layered Tunic',
      price: 89,
      fit: 'Relaxed Oversized',
      tags: ['streetwear', 'patchwork'],
      notes: 'Combines striped and solid shirting across diagonal bias-cut front panels.',
    },
    {
      name: 'Cropped Boxy Resort Overshirt',
      price: 92,
      fit: 'Boxy Cropped',
      tags: ['summer', 'cropped', 'streetwear'],
      notes: 'Re-cuts oversized shirt body into a crisp camp-collar summer overshirt.',
    },
    {
      name: 'Pleated Drawstring Market Tote & Pouch',
      price: 72,
      fit: 'Relaxed Oversized',
      tags: ['bag', 'small-scraps'],
      notes: 'Turns crisp poplin scraps and cuffs into a lined carryall and zip accessory pouch.',
    },
  ],
  tee: [
    {
      name: 'Spliced Raglan Streetwear Hoodie',
      price: 98,
      fit: 'Relaxed Oversized',
      tags: ['streetwear', 'patchwork'],
      notes: 'Merges graphic tee scraps into color-blocked raglan sleeves and a lined hood.',
    },
    {
      name: 'Ruched Asymmetric Mesh-Stitch Top',
      price: 82,
      fit: 'Tailored Classic',
      tags: ['summer', 'evening'],
      notes: 'Features side-seam ruching with exposed neon green overlock stitching.',
    },
    {
      name: 'Cropped Boxy Patchwork Baby Tee',
      price: 74,
      fit: 'Boxy Cropped',
      tags: ['cropped', 'summer', 'small-scraps'],
      notes: 'Joins soft jersey offcuts with decorative flatlock seams for a fitted cropped cut.',
    },
    {
      name: 'Reversible Jersey Lounge Set',
      price: 106,
      fit: 'Relaxed Oversized',
      tags: ['summer', 'patchwork'],
      notes: 'Double-layers thin tee scraps for structure across a boxy top and relaxed shorts.',
    },
  ],
  knit: [
    {
      name: 'Cable-Knit Halter Sweater Vest',
      price: 88,
      fit: 'Boxy Cropped',
      tags: ['cropped', 'streetwear'],
      notes: 'Avoids worn elbows by cutting clean body panels into a sleeveless knit vest.',
    },
    {
      name: 'Steeked Patchwork Zip Cardigan',
      price: 118,
      fit: 'Tailored Classic',
      tags: ['patchwork', 'workwear'],
      notes: 'Combines mixed knit scraps with cotton twill tape reinforcement and matte zip.',
    },
    {
      name: 'Patchwork Knit Lounge Trousers',
      price: 104,
      fit: 'Relaxed Oversized',
      tags: ['streetwear', 'patchwork'],
      notes: 'Uses sweater cuffs as ankle ribbing and backs worn panels with cotton lining.',
    },
    {
      name: 'Ribbed Balaclava, Scarf & Mitts Trio',
      price: 75,
      fit: 'Tailored Classic',
      tags: ['small-scraps', 'bag'],
      notes: 'Ideal when scraps are smaller pieces; maximizes clean rib trimmings.',
    },
  ],
  silk: [
    {
      name: 'Draped Halter Evening Gown',
      price: 142,
      fit: 'Tailored Classic',
      tags: ['evening', 'summer'],
      notes: 'Highlights ornate borders along the empire waist and flowing bias-cut skirt.',
    },
    {
      name: 'Reversible Kimono Duster Jacket',
      price: 124,
      fit: 'Relaxed Oversized',
      tags: ['evening', 'streetwear'],
      notes: 'Pairs delicate silk panels with an organic cotton lining for structured sleeves.',
    },
    {
      name: 'Pleated Wrap Top & Matching Clutch',
      price: 110,
      fit: 'Tailored Classic',
      tags: ['evening', 'bag'],
      notes: 'Frames decorative zari or print motifs cleanly across the front wrap and clutch.',
    },
    {
      name: 'Bias-Cut Cropped Camisole & Scarf',
      price: 94,
      fit: 'Boxy Cropped',
      tags: ['summer', 'cropped', 'small-scraps'],
      notes: 'Uses smaller silk drape remnants with fine French seams and matching neck scarf.',
    },
  ],
  coat: [
    {
      name: 'Cropped Trench Bolero Jacket',
      price: 116,
      fit: 'Boxy Cropped',
      tags: ['cropped', 'workwear'],
      notes: 'Keeps original storm flaps and belted cuffs while cropping waist cleanly.',
    },
    {
      name: 'Structured Tailored Skirt Suit',
      price: 138,
      fit: 'Tailored Classic',
      tags: ['evening', 'workwear'],
      notes: 'Re-patterns oversized coat length into a matching high-waist skirt and vest.',
    },
    {
      name: 'Weatherproof Messenger & Laptop Tote',
      price: 86,
      fit: 'Relaxed Oversized',
      tags: ['bag', 'workwear', 'small-scraps'],
      notes: 'Uses heavy gabardine scraps and original brass buckles.',
    },
    {
      name: 'Contrast-Lined Utility Field Gilet',
      price: 112,
      fit: 'Boxy Cropped',
      tags: ['streetwear', 'workwear'],
      notes: 'Combines coat body panels with oversized bellows pockets and clean binding.',
    },
  ],
};

const STITCH_OPTIONS = [
  { label: 'Neon Green Topstitch (+$15)', value: 'Neon Green Topstitch', fee: 15 },
  { label: 'Concealed Clean Seam ($0)', value: 'Concealed Clean Seam', fee: 0 },
  { label: 'Raw Distressed Edge ($0)', value: 'Raw Distressed Edge', fee: 0 },
];

const ORDER_STAGES: OrderStage[] = ['Awaiting Garments', 'In Tailoring', 'Quality Check', 'Shipped'];
const STORAGE_KEY = 'stitchy_alt_orders_v1';

const DEFAULT_ORDERS: RemakeOrder[] = [
  {
    id: 'SS-301',
    style: 'Sashiko Denim Chore Jacket',
    old: '2 pairs vintage jeans',
    total: 133,
    stage: 'In Tailoring',
    date: 'Dec 12, 2026',
    thumbs: [],
  },
];

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
  );
}

function inspectScrapPhoto(file: File): Promise<ScrapPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const w = 150;
        const h = Math.max(1, Math.round((img.height / img.width) * w));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const px = ctx.getImageData(0, 0, w, h).data;

        let r = 0;
        let g = 0;
        let b = 0;
        const lums: number[] = [];
        for (let i = 0; i < px.length; i += 4) {
          r += px[i];
          g += px[i + 1];
          b += px[i + 2];
          lums.push(0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]);
        }
        const count = lums.length || 1;
        const avgLum = lums.reduce((a, x) => a + x, 0) / count;
        const stdDev = Math.sqrt(lums.reduce((a, x) => a + Math.pow(x - avgLum, 2), 0) / count);

        resolve({
          name: file.name,
          thumbUrl: canvas.toDataURL('image/jpeg', 0.78),
          hex: rgbToHex(Math.round(r / count), Math.round(g / count), Math.round(b / count)),
          tone: avgLum > 155 ? 'Light / Sun-Washed' : avgLum < 82 ? 'Deep / Dark-Toned' : 'Mid-Tone',
          texture: stdDev > 46 ? 'Patterned / Multi-tone scraps' : 'Solid / Even weave',
        });
      };
      img.onerror = () => reject(new Error('Unable to read image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });
}

function GarmentImage({
  src,
  alt,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#0C100C] flex flex-col items-center justify-center p-6 text-center">
        <Scissors className="w-5 h-5 text-[#39FF14] mb-2" aria-hidden="true" />
        <span className="font-mono text-xs text-[#8B9B8B] mb-1">Stitchy Style Atelier</span>
        <span className="font-display text-base font-semibold text-[#F2F7F2]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center block"
    />
  );
}

export default function App() {
  const [filterCat, setFilterCat] = useState<CategoryKey>('all');
  const [currentStyle, setCurrentStyle] = useState<string>(CATALOG[0].name);
  const [currentBasePrice, setCurrentBasePrice] = useState<number>(CATALOG[0].price);

  const [oldClothes, setOldClothes] = useState<string>('');
  const [fit, setFit] = useState<string>('Tailored Classic');
  const [stitchValue, setStitchValue] = useState<string>(STITCH_OPTIONS[0].value);
  const [size, setSize] = useState<string>('M');
  const [notes, setNotes] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [confirmMsg, setConfirmMsg] = useState<string>('');

  const [advMaterial, setAdvMaterial] = useState<MaterialKey>('denim');
  const [advVibe, setAdvVibe] = useState<string>('');
  const [scrapPhotos, setScrapPhotos] = useState<ScrapPhoto[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [adviceSnapshot, setAdviceSnapshot] = useState<{
    material: MaterialKey;
    vibe: string;
    photos: ScrapPhoto[];
  } | null>(null);

  const [orders, setOrders] = useState<RemakeOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as RemakeOrder[];
    } catch {
      // Fallback to default orders when localStorage is unavailable
    }
    return DEFAULT_ORDERS;
  });

  const scrapInputRef = useRef<HTMLInputElement | null>(null);
  const builderRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage write errors
    }
  }, [orders]);

  const filteredCatalog = useMemo(
    () => (filterCat === 'all' ? CATALOG : CATALOG.filter((item) => item.cat === filterCat)),
    [filterCat]
  );

  const stitchFee = useMemo(
    () => STITCH_OPTIONS.find((opt) => opt.value === stitchValue)?.fee ?? 0,
    [stitchValue]
  );

  const totalDue = currentBasePrice + stitchFee;

  const pickStyle = (
    name: string,
    price: number,
    oldHint?: string,
    nextFit?: string,
    nextNotes?: string
  ) => {
    setCurrentStyle(name);
    setCurrentBasePrice(price);
    if (oldHint) setOldClothes(oldHint);
    if (nextFit) setFit(nextFit);
    if (nextNotes) setNotes(nextNotes);
    setConfirmMsg('');
    builderRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScrapFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const availableSlots = 4 - scrapPhotos.length;
    if (availableSlots <= 0) return;

    const files = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, availableSlots);
    if (!files.length) return;

    try {
      const inspected = await Promise.all(files.map(inspectScrapPhoto));
      const nextPhotos = [...scrapPhotos, ...inspected].slice(0, 4);
      setScrapPhotos(nextPhotos);
      setAdviceSnapshot({
        material: advMaterial,
        vibe: advVibe.trim(),
        photos: nextPhotos,
      });
    } catch {
      // Ignore unreadable files
    }
  };

  const handleRemovePhoto = (index: number) => {
    const nextPhotos = scrapPhotos.filter((_, idx) => idx !== index);
    setScrapPhotos(nextPhotos);
    if (adviceSnapshot) {
      setAdviceSnapshot({
        material: advMaterial,
        vibe: advVibe.trim(),
        photos: nextPhotos,
      });
    }
  };

  const handleClearPhotos = () => {
    setScrapPhotos([]);
    if (scrapInputRef.current) scrapInputRef.current.value = '';
    if (adviceSnapshot) {
      setAdviceSnapshot({
        material: advMaterial,
        vibe: advVibe.trim(),
        photos: [],
      });
    }
  };

  const handleGenerateAdvice = () => {
    setAdviceSnapshot({
      material: advMaterial,
      vibe: advVibe.trim(),
      photos: scrapPhotos,
    });
  };

  const advisorComputed = useMemo(() => {
    if (!adviceSnapshot) return null;
    const matLabel =
      MATERIAL_OPTIONS.find((m) => m.value === adviceSnapshot.material)?.label ?? 'Old Denim / Jeans';
    const vibe = adviceSnapshot.vibe;
    const vibeLower = vibe.toLowerCase();
    const photos = adviceSnapshot.photos;
    const hasPhotos = photos.length > 0;

    const obsFabric = hasPhotos
      ? `Inspected ${photos.length} photo(s) paired with ${matLabel}. Palette reads ${photos[0].tone.toLowerCase()} with ${photos[0].texture.toLowerCase()}.`
      : `Based on ${matLabel}. Add 1–4 scrap photos above to inspect exact dye tones and seam wear.`;

    const obsYield = hasPhotos
      ? photos.length >= 2
        ? `Multiple pieces across ${photos.length} photos—well suited for colour-blocked paneling while trimming worn hems.`
        : 'Single view inspected—cut clean center panels for torso and reserve offcuts for pocket bindings.'
      : `Standard bundle supports 1 full garment or 2 accessories.${vibe ? ` Layout tuned toward "${vibe}".` : ''}`;

    const obsStitch =
      hasPhotos && photos[0].tone.includes('Dark')
        ? 'Darker fabric pairs sharply with Neon Green Topstitch and matte hardware along seam lines.'
        : 'Mid-to-light fabric reads cleanest with flat-felled seams and crisp green contrast piping.';

    const pool = [...(ADVISOR_IDEAS[adviceSnapshot.material] || ADVISOR_IDEAS.denim)];
    pool.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (vibeLower) {
        a.tags.forEach((t) => {
          if (vibeLower.includes(t)) scoreA += 3;
        });
        b.tags.forEach((t) => {
          if (vibeLower.includes(t)) scoreB += 3;
        });
      }
      if (hasPhotos && photos.length >= 2) {
        if (a.tags.includes('patchwork') || a.tags.includes('small-scraps')) scoreA += 2;
        if (b.tags.includes('patchwork') || b.tags.includes('small-scraps')) scoreB += 2;
      }
      return scoreB - scoreA;
    });

    const ideas = pool.slice(0, 4).map((idea) => {
      const photoHint = hasPhotos
        ? `Tailored from your ${photos.length} ${matLabel} photo(s) (${photos[0].tone}).`
        : `${matLabel} bundle`;
      const customNote = vibe ? `${idea.notes} Styled toward: ${vibe}.` : idea.notes;
      return { ...idea, photoHint, customNote };
    });

    return { obsFabric, obsYield, obsStitch, ideas, photos };
  }, [adviceSnapshot]);

  const handleOrderSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const id = `SS-${Math.floor(302 + Math.random() * 690)}`;
    const newOrder: RemakeOrder = {
      id,
      style: currentStyle,
      old: oldClothes,
      total: totalDue,
      stage: 'Awaiting Garments',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      thumbs: scrapPhotos.map((p) => p.thumbUrl),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setScrapPhotos([]);
    if (scrapInputRef.current) scrapInputRef.current.value = '';
    setConfirmMsg(`Order ${id} confirmed — track your tailoring progress below.`);
  };

  const handleAdvanceOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        const nextStage = ORDER_STAGES[ORDER_STAGES.indexOf(order.stage) + 1];
        return nextStage ? { ...order, stage: nextStage } : order;
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#060806] text-[#F2F7F2] font-sans antialiased">
      <header className="sticky top-0 z-40 bg-[#060806] border-b border-[#222B22]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-bold tracking-tight text-[#F2F7F2] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#39FF14]"
          >
            Stitchy<span className="italic text-[#39FF14] neon-green-text">Style</span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#C4D0C4]">
            <a
              href="#catalog"
              className="hover:text-[#39FF14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Remake Styles
            </a>
            <a
              href="#advisor"
              className="hover:text-[#39FF14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Style Advisor
            </a>
            <a
              href="#builder"
              className="hover:text-[#39FF14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Order Builder
            </a>
            <a
              href="#orders"
              className="hover:text-[#39FF14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Orders ({orders.length})
            </a>
          </nav>

          <a
            href="#builder"
            className="px-4 py-2 text-xs font-semibold tracking-wide text-[#060806] bg-[#39FF14] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all whitespace-nowrap shrink-0"
          >
            New Order
          </a>
        </div>
      </header>

      <main>
        <section id="top" className="atelier-grid-bg py-14 sm:py-20 border-b border-[#222B22]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#39FF14] neon-green-text mb-4">Upcycling Garment Atelier · Zero Waste</p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-[#F2F7F2] leading-[1.06] mb-3 text-balance">
                Your old fit could be your <span className="italic text-[#39FF14] neon-green-text">next favourite.</span>
              </h1>
              <p className="font-display text-xl sm:text-2xl text-[#C4D0C4] mb-5">
                Don&apos;t just throw it—stitch it.
              </p>
              <p className="text-base text-[#C4D0C4] leading-relaxed max-w-[48ch] mb-8">
                Send in worn jeans, dress shirts, t-shirts, or sarees. Choose a remake silhouette or upload scrap
                photos for tailored suggestions.
              </p>

              <div className="flex flex-wrap items-center gap-6 mb-10">
                <a
                  href="#builder"
                  className="px-6 py-3.5 text-sm font-semibold text-[#060806] bg-[#39FF14] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all whitespace-nowrap shrink-0"
                >
                  Start Custom Remake
                </a>
                <a
                  href="#advisor"
                  className="text-sm font-semibold text-[#F2F7F2] underline underline-offset-4 hover:text-[#39FF14] transition-colors whitespace-nowrap shrink-0"
                >
                  Try Material Advisor →
                </a>
              </div>

              <dl className="grid grid-cols-3 gap-6 pt-6 border-t border-dashed border-[#2A3B2A]">
                <div>
                  <dt className="text-xs text-[#8B9B8B]">Avg turnaround</dt>
                  <dd className="font-mono text-lg font-medium text-[#F2F7F2] mt-1 tabular-nums">14 Days</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#8B9B8B]">Saved per order</dt>
                  <dd className="font-mono text-lg font-medium text-[#F2F7F2] mt-1 tabular-nums">1.2 kg</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#8B9B8B]">Scrap returned</dt>
                  <dd className="font-mono text-lg font-medium text-[#39FF14] neon-green-text mt-1 tabular-nums">100%</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <figure className="border border-[#39FF14]/70 neon-green-border bg-[#0C100C] rounded-[2px] overflow-hidden">
                <div className="aspect-[4/3] w-full bg-[#060806]">
                  <GarmentImage
                    src={CATALOG[0].imageUrl}
                    alt="Cartoon illustration of a flat-lay Sashiko indigo denim chore jacket with neon green stitching made from vintage jeans"
                    fallbackTitle="2× Vintage Jeans → Sashiko Chore Jacket"
                  />
                </div>
                <figcaption className="border-t border-[#222B22] bg-[#0C100C] px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#39FF14] neon-green-text">Featured Atelier Remake</p>
                    <p className="font-display text-base sm:text-lg font-semibold text-[#F2F7F2] mt-0.5">
                      2× Vintage Jeans → Sashiko Chore Jacket
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-[#39FF14] neon-green-text shrink-0 tabular-nums">
                    1.4 kg saved
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="catalog" className="py-16 bg-[#0C100C] border-b border-[#222B22]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#222B22]">
              <div>
                <p className="font-mono text-xs text-[#39FF14] neon-green-text mb-1">01. Curated Remakes</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F7F2]">
                  Popular transformations
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'outerwear', label: 'Outerwear' },
                    { key: 'tops', label: 'Tops' },
                    { key: 'sets', label: 'Sets & Bags' },
                  ] as const
                ).map((btn) => {
                  const active = filterCat === btn.key;
                  return (
                    <button
                      key={btn.key}
                      type="button"
                      onClick={() => setFilterCat(btn.key)}
                      className={`px-3.5 py-2 text-xs rounded-[2px] border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'font-semibold bg-[#39FF14] border-[#39FF14] text-[#060806] neon-green-btn'
                          : 'font-medium bg-[#060806] border-[#222B22] text-[#C4D0C4] hover:border-[#39FF14] hover:text-[#F2F7F2]'
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredCatalog.map((item) => {
                const isSelected = currentStyle === item.name;
                return (
                  <article
                    key={item.id}
                    className={`bg-[#060806] rounded-[2px] border flex flex-col justify-between transition-all ${
                      isSelected ? 'border-[#39FF14] neon-green-border' : 'border-[#222B22]'
                    }`}
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[#060806] border-b border-[#222B22] overflow-hidden">
                        <GarmentImage
                          src={item.imageUrl}
                          alt={`Flat-lay cartoon illustration of ${item.name} made from ${item.req}`}
                          fallbackTitle={item.name}
                        />
                      </div>
                      <div className="p-5 pb-0">
                        <div className="flex items-center justify-between gap-3 text-xs text-[#8B9B8B] mb-2">
                          <span>
                            {item.req} · {item.catLabel}
                          </span>
                          <span className="font-mono text-sm font-medium text-[#39FF14] neon-green-text tabular-nums shrink-0">
                            ${item.price}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#F2F7F2] mb-2">{item.name}</h3>
                        <p className="text-sm text-[#C4D0C4] leading-relaxed">{item.desc}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-5">
                      <button
                        type="button"
                        onClick={() => pickStyle(item.name, item.price, item.req)}
                        className={`w-full py-2.5 px-4 text-xs font-semibold rounded-[2px] border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#39FF14] border-[#39FF14] text-[#060806] neon-green-btn'
                            : 'bg-[#0C100C] border-[#2A3B2A] text-[#F2F7F2] hover:border-[#39FF14] hover:text-[#39FF14] neon-green-outline-btn'
                        }`}
                      >
                        {isSelected ? 'Selected for Order' : 'Choose Style'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="advisor" className="atelier-grid-bg py-16 border-b border-[#222B22]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#39FF14] neon-green-text mb-1">02. Smart Material Advisor</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F7F2] text-balance">
                Upload scrap photos for custom style ideas
              </h2>
              <p className="text-sm text-[#C4D0C4] mt-2 leading-relaxed">
                Share 1–4 photos of your old garments, choose the primary fabric, and add your desired vibe for four
                tailored remake suggestions.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void handleScrapFiles(e.dataTransfer.files);
              }}
              className={`rounded-[2px] border border-dashed bg-[#0C100C] p-5 transition-all ${
                isDragging ? 'border-[#39FF14] neon-green-border' : 'border-[#2A3B2A] hover:border-[#39FF14]'
              }`}
            >
              <input
                ref={scrapInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  void handleScrapFiles(e.target.files);
                }}
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#F2F7F2]">
                    {scrapPhotos.length === 0
                      ? 'Drop 1–4 scrap garment photos here'
                      : `${scrapPhotos.length} of 4 scrap photo${scrapPhotos.length > 1 ? 's' : ''} attached`}
                  </p>
                  <p className="text-xs text-[#8B9B8B] mt-0.5">
                    Show colour, weave, prints, or worn areas for better yield advice.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {scrapPhotos.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearPhotos}
                      className="px-2 py-2 text-xs text-[#8B9B8B] hover:text-[#F2F7F2] underline underline-offset-4 cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={scrapPhotos.length >= 4}
                    onClick={() => scrapInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#39FF14] bg-[#060806] border border-[#39FF14]/60 neon-green-outline-btn rounded-[2px] hover:bg-[#39FF14] hover:text-[#060806] disabled:opacity-45 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    {scrapPhotos.length >= 4 ? 'Max 4 Photos' : 'Upload Photos'}
                  </button>
                </div>
              </div>

              {scrapPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-[#222B22]">
                  {scrapPhotos.map((photo, idx) => (
                    <div
                      key={`${photo.name}-${idx}`}
                      className="relative rounded-[2px] overflow-hidden border border-[#222B22] bg-[#060806]"
                    >
                      <img src={photo.thumbUrl} alt={photo.name} className="w-full h-24 object-cover" />
                      <div className="px-2.5 py-2 text-xs flex items-center justify-between gap-2">
                        <span className="truncate text-[#C4D0C4]">{photo.tone}</span>
                        <span
                          className="w-3.5 h-3.5 rounded-[1px] border border-white/25 shrink-0"
                          style={{ backgroundColor: photo.hex }}
                          title={photo.hex}
                        />
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${photo.name}`}
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1.5 right-1.5 p-1 bg-[#060806] text-[#F2F7F2] border border-[#222B22] rounded-[2px] hover:border-[#39FF14] hover:text-[#39FF14] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4">
                <label htmlFor="adv-material" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                  Primary Old Material
                </label>
                <select
                  id="adv-material"
                  value={advMaterial}
                  onChange={(e) => setAdvMaterial(e.target.value as MaterialKey)}
                  className="w-full h-11 px-3 text-sm bg-[#0C100C] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] focus:border-[#39FF14] focus:outline-none"
                >
                  {MATERIAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-5">
                <label htmlFor="adv-vibe" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                  Desired Vibe or Notes
                </label>
                <input
                  id="adv-vibe"
                  type="text"
                  value={advVibe}
                  onChange={(e) => setAdvVibe(e.target.value)}
                  placeholder="e.g. boxy streetwear, summer evening, utility bag"
                  className="w-full h-11 px-3.5 text-sm bg-[#0C100C] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] placeholder:text-[#6B7A6B] focus:border-[#39FF14] focus:outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={handleGenerateAdvice}
                  className="w-full h-11 px-4 text-sm font-semibold text-[#060806] bg-[#39FF14] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Generate Ideas
                </button>
              </div>
            </div>

            {advisorComputed && (
              <div className="space-y-8 pt-6 border-t border-[#222B22]">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-xs font-medium text-[#39FF14] neon-green-text">
                      Fabric Inspection &amp; Cut Notes
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#C4D0C4]">
                      {advisorComputed.photos.length > 0 ? (
                        advisorComputed.photos.map((p, idx) => (
                          <span key={`${p.hex}-${idx}`} className="inline-flex items-center gap-1.5">
                            <span
                              className="w-3 h-3 rounded-[1px] border border-white/25"
                              style={{ backgroundColor: p.hex }}
                            />
                            <span>{p.hex.toUpperCase()}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-[#8B9B8B] font-sans">
                          No photos attached — add scrap images above for dye matching
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-y border-dashed border-[#2A3B2A] text-xs leading-relaxed">
                    <div>
                      <p className="font-semibold text-[#F2F7F2] mb-1">Observed Fabric &amp; Tone</p>
                      <p className="text-[#C4D0C4]">{advisorComputed.obsFabric}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#F2F7F2] mb-1">Scrap Yield &amp; Patterning</p>
                      <p className="text-[#C4D0C4]">{advisorComputed.obsYield}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#F2F7F2] mb-1">Recommended Seam Finish</p>
                      <p className="text-[#C4D0C4]">{advisorComputed.obsStitch}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#2A3B2A] bg-[#0C100C] divide-y sm:divide-y-0 sm:divide-x divide-[#222B22]">
                  {advisorComputed.ideas.map((idea) => (
                    <div key={idea.name} className="p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <h3 className="font-display font-semibold text-base text-[#F2F7F2]">{idea.name}</h3>
                          <span className="font-mono text-xs font-medium text-[#39FF14] neon-green-text shrink-0 tabular-nums">
                            ${idea.price}
                          </span>
                        </div>
                        <p className="text-xs text-[#8B9B8B] mb-2.5">{idea.fit}</p>
                        <p className="text-xs text-[#C4D0C4] leading-relaxed mb-5">{idea.customNote}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => pickStyle(idea.name, idea.price, idea.photoHint, idea.fit, idea.customNote)}
                        className="text-left text-xs font-semibold text-[#39FF14] neon-green-text underline underline-offset-4 hover:text-[#F2F7F2] transition-colors cursor-pointer"
                      >
                        Use This Style →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="builder" ref={builderRef} className="py-16 bg-[#0C100C] border-b border-[#222B22]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <p className="font-mono text-xs text-[#39FF14] neon-green-text mb-1">03. Order Builder</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F7F2]">
                Configure your remake order
              </h2>
            </div>

            <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="form-style" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                      Selected Remake Style
                    </label>
                    <input
                      id="form-style"
                      type="text"
                      readOnly
                      value={currentStyle}
                      className="w-full h-11 px-3 text-sm bg-[#060806] border border-[#39FF14]/60 rounded-[2px] text-[#F2F7F2] font-medium"
                    />
                  </div>
                  <div>
                    <label htmlFor="form-old-clothes" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                      Old Clothes Sending In
                    </label>
                    <input
                      id="form-old-clothes"
                      required
                      type="text"
                      value={oldClothes}
                      onChange={(e) => setOldClothes(e.target.value)}
                      placeholder="e.g. 2 pairs blue jeans"
                      className="w-full h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] placeholder:text-[#6B7A6B] focus:border-[#39FF14] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="form-fit" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                      Fit
                    </label>
                    <select
                      id="form-fit"
                      value={fit}
                      onChange={(e) => setFit(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] focus:border-[#39FF14] focus:outline-none"
                    >
                      <option value="Tailored Classic">Tailored Classic</option>
                      <option value="Boxy Cropped">Boxy Cropped</option>
                      <option value="Relaxed Oversized">Relaxed Oversized</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="form-stitch" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                      Stitch Style
                    </label>
                    <select
                      id="form-stitch"
                      value={stitchValue}
                      onChange={(e) => setStitchValue(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] focus:border-[#39FF14] focus:outline-none"
                    >
                      {STITCH_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="form-size" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                      Size
                    </label>
                    <select
                      id="form-size"
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] focus:border-[#39FF14] focus:outline-none"
                    >
                      {['XS', 'S', 'M', 'L', 'XL', 'Custom'].map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="form-notes" className="block text-xs font-medium text-[#C4D0C4] mb-1.5">
                    Tailor Instructions &amp; Measurements
                  </label>
                  <textarea
                    id="form-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Pockets to keep, sleeve length, or chest/waist measurements..."
                    className="w-full p-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] placeholder:text-[#6B7A6B] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    id="form-name"
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] placeholder:text-[#6B7A6B] focus:border-[#39FF14] focus:outline-none"
                  />
                  <input
                    id="form-address"
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Pickup & Return Address *"
                    className="h-11 px-3 text-sm bg-[#060806] border border-[#2A3B2A] rounded-[2px] text-[#F2F7F2] placeholder:text-[#6B7A6B] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <aside className="lg:col-span-5 bg-[#060806] rounded-[2px] border border-[#39FF14]/70 neon-green-border p-6 sm:p-7 space-y-5">
                <h3 className="font-display text-xl font-bold text-[#F2F7F2] border-b border-[#222B22] pb-3">
                  Order Summary
                </h3>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8B9B8B]">Style</dt>
                    <dd className="font-medium text-[#F2F7F2] text-right">{currentStyle}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8B9B8B]">Base Tailoring</dt>
                    <dd className="font-mono text-[#F2F7F2] tabular-nums">${currentBasePrice}.00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8B9B8B]">Stitch Upgrade</dt>
                    <dd className="font-mono text-[#F2F7F2] tabular-nums">${stitchFee}.00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8B9B8B]">Scrap Photos</dt>
                    <dd className="font-mono text-[#39FF14] neon-green-text tabular-nums">{scrapPhotos.length} attached</dd>
                  </div>
                  {scrapPhotos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {scrapPhotos.map((p, idx) => (
                        <img
                          key={`${p.name}-${idx}`}
                          src={p.thumbUrl}
                          alt={p.name}
                          className="w-10 h-10 rounded-[2px] object-cover border border-[#2A3B2A]"
                        />
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between pt-4 border-t border-dashed border-[#2A3B2A] text-base font-bold">
                    <dt className="text-[#F2F7F2]">Total Due</dt>
                    <dd className="font-mono text-[#39FF14] neon-green-text tabular-nums">${totalDue}.00</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 text-sm font-semibold text-[#060806] bg-[#39FF14] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all cursor-pointer"
                >
                  Confirm Remake Order
                </button>

                {confirmMsg && (
                  <p className="text-xs text-[#39FF14] neon-green-text bg-[#0C100C] border border-[#39FF14]/60 neon-green-border rounded-[2px] p-3">
                    {confirmMsg}
                  </p>
                )}
              </aside>
            </form>
          </div>
        </section>

        <section id="orders" className="pt-16 pb-32 bg-[#060806]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <p className="font-mono text-xs text-[#39FF14] neon-green-text mb-1">04. Order Tracking</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F7F2]">
                Active &amp; past commissions
              </h2>
            </div>

            <div className="border-t border-b border-[#2A3B2A] divide-y divide-[#222B22] bg-[#0C100C]">
              {orders.map((order) => {
                const nextStage = ORDER_STAGES[ORDER_STAGES.indexOf(order.stage) + 1];
                return (
                  <div
                    key={order.id}
                    className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-xs text-[#8B9B8B] tabular-nums">
                        {order.id} · {order.date} ·{' '}
                        <span className="text-[#39FF14] neon-green-text font-medium">{order.stage}</span>
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#F2F7F2] mt-1">{order.style}</h3>
                      <p className="text-xs text-[#C4D0C4] mt-0.5">From: {order.old}</p>
                      {order.thumbs.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2.5">
                          {order.thumbs.map((thumb, idx) => (
                            <img
                              key={idx}
                              src={thumb}
                              alt="Scrap cloth"
                              className="w-10 h-10 rounded-[2px] object-cover border border-[#2A3B2A]"
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono text-base font-bold text-[#F2F7F2] tabular-nums">
                        ${order.total}.00
                      </span>
                      {nextStage ? (
                        <button
                          type="button"
                          onClick={() => handleAdvanceOrder(order.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-[#39FF14] bg-[#060806] border border-[#39FF14]/60 neon-green-outline-btn rounded-[2px] hover:bg-[#39FF14] hover:text-[#060806] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Move to {nextStage}
                        </button>
                      ) : (
                        <span className="font-mono text-xs text-[#8B9B8B]">Completed</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <AtelierSongPlayer />
    </div>
  );
}
