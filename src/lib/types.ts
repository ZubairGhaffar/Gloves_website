export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export type CategoryStageVariant =
  | 'diagonal-charcoal'
  | 'architectural-light'
  | 'industrial-slate'
  | 'split-angle'
  | 'chevron-graphite'
  | 'frame-grid';

export type CategoryIconKey =
  | 'wrench'
  | 'flame'
  | 'truck'
  | 'hard-hat'
  | 'leaf'
  | 'zap'
  | 'droplets'
  | 'snowflake'
  | 'shield'
  | 'layers'
  | 'wallet'
  | 'briefcase'
  | 'package'
  | 'globe'
  | 'shopping-bag';

export interface CategoryShowcaseConfig {
  productImage?: string;
  originalProductImage?: string;
  isTransparentCutout?: boolean;
  iconUrl?: string;
  iconKey?: CategoryIconKey;
  accentColor?: string;
  stageVariant?: CategoryStageVariant;
  imageScale?: number;
  imageOffsetX?: number;
  imageOffsetY?: number;
  overflowAmount?: number;
  imageRotation?: number;
  shortLabel?: string;
  showInShowcase?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  showcase?: CategoryShowcaseConfig;
  parentId: string | null;
  displayOrder: number;
  active: boolean;
  archived?: boolean;
  productCount?: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  subcategoryId?: string | null;
  description: string;
  shortDescription?: string;
  materials: string[];
  sizes: string[];
  colors: string[];
  industries: string[];
  features: string[];
  specifications: ProductSpec[];
  certifications: string[];
  images: string[];
  datasheetUrl?: string;
  moq?: string;
  priceNote?: string;
  featured: boolean;
  status: 'published' | 'draft' | 'archived';
  isSampleData?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
  categoryName?: string;
  categorySlug?: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  desktopImage: string;
  mobileImage?: string;
  categorySlug?: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  textAlignment: 'left' | 'center';
  overlayOpacity: number;
  displayOrder: number;
  active: boolean;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type QuoteStatus = 'New' | 'Under Review' | 'Quotation Sent' | 'Accepted' | 'Closed';

export interface QuoteItem {
  productId: string;
  name: string;
  sku: string;
  image?: string;
  size?: string;
  color?: string;
  quantity: number;
}

export interface QuoteRequest {
  id: string;
  referenceNumber: string;
  items: QuoteItem[];
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  estimatedOrderQuantity: string;
  deliveryDestination?: string;
  additionalRequirements?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  privacyConsent: boolean;
  status: QuoteStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomManufacturingRequest {
  id: string;
  referenceNumber: string;
  gloveCategory: string;
  preferredMaterial: string;
  designRequirements: string;
  color: string;
  stitching: string;
  fittings: string;
  leatherFinishing: string;
  sizeRange: string;
  customBranding: string;
  packagingRequirements: string;
  estimatedOrderQuantity: string;
  specialRequirements?: string;
  referenceFileUrl?: string;
  referenceFileName?: string;
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  status: QuoteStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  subject: string;
  message: string;
  status: 'New' | 'Read' | 'Replied' | 'Archived';
  createdAt: string;
  updatedAt: string;
}

export interface Exhibition {
  id: string;
  title: string;
  country: string;
  location: string;
  venue: string;
  hallBooth?: string;
  startDate: string;
  endDate: string;
  description: string;
  image: string;
  gallery?: string[];
  externalLink?: string;
  isFeaturedAnnouncement?: boolean;
  active: boolean;
  status?: 'upcoming' | 'past';
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  name: string;
  issuingOrganization: string;
  scope: string;
  issueDate?: string;
  expiryDate?: string;
  thumbnail: string;
  pdfUrl: string;
  verifiedLabel?: string;
  isSampleData?: boolean;
  active: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Catalog {
  id: string;
  title: string;
  edition: string;
  year: number;
  description: string;
  coverImage: string;
  pdfUrl: string;
  isCurrent: boolean;
  pageCount?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  consent: boolean;
  active: boolean;
  subscribedAt: string;
  unsubscribedAt?: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  altText?: string;
  bucket?: string;
  storagePath?: string;
  uploadedBy?: string;
  createdAt: string;
}

export interface SiteSettings {
  id: string;
  companyName: string;
  tagline: string;
  intro: string;
  address: string;
  city: string;
  country: string;
  email: string;
  salesEmail: string;
  phone: string;
  whatsapp?: string;
  businessHours: string;
  mapEmbedQuery: string;
  socialLinks: {
    linkedin?: string;
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  sliderSettings: {
    autoplayMs: number;
    showIndicators: boolean;
    pauseOnHover: boolean;
  };
  homepageSections: {
    showCategories: boolean;
    showFeatured: boolean;
    showCapabilities: boolean;
    showCertifications: boolean;
    showExhibitions: boolean;
  };
  memberships: Array<{ name: string; description: string }>;
  announcement: {
    enabled: boolean;
    text: string;
    href: string;
    linkLabel: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
  };
  updatedAt: string;
}

export interface OutboxEmail {
  id: string;
  to: string;
  subject: string;
  preview: string;
  mode: 'smtp' | 'logged';
  createdAt: string;
}

export interface DashboardSummary {
  totalProducts: number;
  publishedProducts: number;
  activeCategories: number;
  featuredProducts: number;
  pendingCustomInquiries: number;
  unreadMessages: number;
  newsletterSubscribers: number;
  totalSlides: number;
  activeExhibitions: number;
  certificates: number;
  catalogs: number;
  recentActivity: Array<{
    id: string;
    type: 'custom' | 'message' | 'product';
    title: string;
    detail: string;
    timestamp: string;
  }>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
