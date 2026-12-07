export type UserRole = 'merchant' | 'admin';

export type TradeSlug =
  | 'boulangerie'
  | 'boucherie'
  | 'fleuriste'
  | 'epicerie'
  | 'pret-a-porter'
  | 'decoration'
  | 'artisanat';

export type GraphicVariantId = 'tradition' | 'atelier-epure' | 'marche-moderne';

export type AdminSectionId =
  | 'dashboard'
  | 'pages'
  | 'appearance'
  | 'catalog'
  | 'categories'
  | 'promotions'
  | 'anti-waste'
  | 'losses'
  | 'media'
  | 'inquiries'
  | 'settings'
  | 'demo'
  | 'wordpress-export';

export type BusinessBlockType =
  | 'hero-banner'
  | 'business-presentation'
  | 'text-image'
  | 'photo-gallery'
  | 'product-catalog'
  | 'product-grid'
  | 'product-card'
  | 'categories'
  | 'opening-hours'
  | 'contact-details'
  | 'location-map'
  | 'call-button'
  | 'whatsapp-button'
  | 'contact-form'
  | 'customer-reviews'
  | 'services'
  | 'news'
  | 'promotions'
  | 'anti-waste'
  | 'site-footer'
  | 'columns';

export type BlockLockMode = 'contentOnly' | 'unlocked';

export interface ColumnCell {
  id: string;
  heading: string;
  text: string;
  buttonLabel?: string;
  buttonUrl?: string;
}

export interface EditorBlock {
  id: string;
  type: BusinessBlockType;
  label: string;
  lockMode: BlockLockMode;
  attributes: {
    title?: string;
    subtitle?: string;
    body?: string;
    ctaLabel?: string;
    ctaUrl?: string;
    imageUrl?: string;
    imageAlt?: string;
    galleryImages?: Array<{ id: string; url: string; caption: string }>;
    featuredProductId?: string;
    limit?: number;
    items?: Array<{ id: string; title: string; detail: string }>;
    columns?: ColumnCell[];
  };
}

export interface PageRevision {
  id: string;
  timestamp: string;
  author: string;
  summary: string;
  blocks: EditorBlock[];
}

export interface SitePage {
  id: string;
  title: string;
  slug: string;
  status: 'published' | 'draft';
  updatedAt: string;
  blocks: EditorBlock[];
  revisions: PageRevision[];
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ProductItem {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  unitCost: number;
  unit: string;
  origin: string;
  description: string;
  imageUrl?: string;
  inStock: boolean;
  featured: boolean;
}

export type OfferKind = 'promotion' | 'anti_waste';
export type AvailabilityStatus = 'available' | 'low_stock' | 'sold_out' | 'scheduled';

export interface OfferItem {
  id: string;
  productId?: string;
  title: string;
  kind: OfferKind;
  promoType: string;
  antiWasteType: string;
  initialPrice: number;
  reducedPrice: number;
  quantityAvailable: number;
  quantityReserved: number;
  allowReservation: boolean;
  availabilityStatus: AvailabilityStatus;
  startsAt: string;
  endsAt: string;
}

export type LossReason = 'invendu' | 'peremption' | 'casse' | 'deterioration';

export interface LossEntry {
  id: string;
  productId?: string;
  productName: string;
  categoryName: string;
  quantityLost: number;
  unitCost: number;
  lossValue: number;
  reason: LossReason;
  declaredDate: string;
  recoveredQuantity: number;
  recoveredRevenue: number;
  stockReliabilityConfirmed: boolean;
  notes: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  category: string;
  dimensions: string;
}

export interface ClientInquiry {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'nouveau' | 'traite';
}

export interface ShopSettings {
  shopName: string;
  tradeSlug: TradeSlug;
  tradeLabel: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  hoursSummary: string;
  hoursDetailed: Array<{ day: string; hours: string }>;
  variantId: GraphicVariantId;
}

export interface BlockPatternPreset {
  id: string;
  title: string;
  trade: TradeSlug | 'all';
  description: string;
  blocks: Array<Omit<EditorBlock, 'id'>>;
}

export interface BlockDefinition {
  type: BusinessBlockType;
  title: string;
  description: string;
  category: 'vitrine' | 'catalogue' | 'commerce' | 'structure';
  isDynamic: boolean;
  defaultAttributes: EditorBlock['attributes'];
}
