import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('mailto:') ||
      val.startsWith('tel:'),
    'URL must be relative or use http(s), mailto, or tel.'
  );

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(80),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters for the admin password.').max(120),
});

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(120),
  role: z.enum(['super_admin', 'admin', 'editor']).default('editor'),
  active: z.boolean().default(true),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(['super_admin', 'admin', 'editor']).optional(),
  active: z.boolean().optional(),
  password: z.string().min(8).max(120).optional(),
});

export const categoryShowcaseSchema = z.object({
  productImage: safeUrlSchema.optional(),
  originalProductImage: safeUrlSchema.optional(),
  isTransparentCutout: z.boolean().optional(),
  iconUrl: safeUrlSchema.optional(),
  iconKey: z
    .enum([
      'wrench',
      'flame',
      'truck',
      'hard-hat',
      'leaf',
      'zap',
      'droplets',
      'snowflake',
      'shield',
      'layers',
      'wallet',
      'briefcase',
      'package',
      'globe',
      'shopping-bag',
    ])
    .optional(),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color like #F5B820.')
    .optional(),
  stageVariant: z
    .enum([
      'diagonal-charcoal',
      'architectural-light',
      'industrial-slate',
      'split-angle',
      'chevron-graphite',
      'frame-grid',
    ])
    .optional(),
  imageScale: z.coerce.number().min(0.7).max(1.65).optional(),
  imageOffsetX: z.coerce.number().min(-40).max(40).optional(),
  imageOffsetY: z.coerce.number().min(-45).max(35).optional(),
  overflowAmount: z.coerce.number().min(0).max(50).optional(),
  imageRotation: z.coerce.number().min(-25).max(25).optional(),
  shortLabel: z.string().trim().max(80).optional(),
  showInShowcase: z.boolean().optional(),
});

export const removeBackgroundSchema = z.object({
  imageUrl: z.string().trim().min(1, 'Image URL is required.'),
  fuzzPercent: z.coerce.number().min(2).max(28).default(10),
  trim: z.boolean().default(true),
  featherEdges: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(600).default(''),
  image: safeUrlSchema.default(''),
  showcase: categoryShowcaseSchema.optional(),
  parentId: z.string().trim().nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
  archived: z.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required.').max(160),
  slug: z.string().trim().max(180).optional(),
  sku: z.string().trim().min(2, 'SKU / Article number is required.').max(60),
  categoryId: z.string().trim().min(1, 'Category is required.'),
  subcategoryId: z.string().trim().nullable().optional(),
  description: z.string().trim().min(10, 'Description should be at least 10 characters.').max(5000),
  shortDescription: z.string().trim().max(300).optional(),
  materials: z.array(z.string().trim().min(1).max(80)).default([]),
  sizes: z.array(z.string().trim().min(1).max(40)).default([]),
  colors: z.array(z.string().trim().min(1).max(40)).default([]),
  industries: z.array(z.string().trim().min(1).max(80)).default([]),
  features: z.array(z.string().trim().min(1).max(100)).default([]),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(200),
      })
    )
    .default([]),
  certifications: z.array(z.string().trim().min(1).max(100)).default([]),
  images: z.array(safeUrlSchema).default([]),
  datasheetUrl: safeUrlSchema.optional(),
  moq: z.string().trim().max(80).optional(),
  priceNote: z.string().trim().max(100).optional(),
  featured: z.boolean().default(false),
  status: z.enum(['published', 'draft', 'archived']).default('published'),
  isSampleData: z.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
});

export const heroSlideSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(100).optional(),
  description: z.string().trim().max(400).default(''),
  desktopImage: safeUrlSchema.refine((v) => v.length > 0, 'Desktop banner image is required.'),
  mobileImage: safeUrlSchema.optional(),
  categorySlug: z.string().trim().max(120).optional(),
  primaryCtaLabel: z.string().trim().min(1).max(50).default('Explore Range'),
  primaryCtaHref: safeUrlSchema.default('/products'),
  secondaryCtaLabel: z.string().trim().max(50).optional(),
  secondaryCtaHref: safeUrlSchema.optional(),
  textAlignment: z.enum(['left', 'center']).default('left'),
  overlayOpacity: z.coerce.number().min(0.1).max(0.9).default(0.6),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  active: z.boolean().default(true),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
});

export const quoteRequestSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        name: z.string().trim().min(1).max(160),
        sku: z.string().trim().min(1).max(60),
        image: safeUrlSchema.optional(),
        size: z.string().trim().max(40).optional(),
        color: z.string().trim().max(40).optional(),
        quantity: z.coerce.number().int().min(1).max(10000000),
      })
    )
    .min(1, 'Add at least one product to your quotation request.'),
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  companyName: z.string().trim().min(2, 'Company name is required.').max(160),
  email: z.string().trim().email('Valid business email is required.'),
  phone: z.string().trim().min(5, 'Phone number is required.').max(40),
  country: z.string().trim().min(2, 'Country is required.').max(80),
  estimatedOrderQuantity: z.string().trim().min(1, 'Estimated order quantity is required.').max(100),
  deliveryDestination: z.string().trim().max(200).optional(),
  additionalRequirements: z.string().trim().max(2000).optional(),
  attachmentUrl: safeUrlSchema.optional(),
  attachmentName: z.string().trim().max(180).optional(),
  privacyConsent: z.literal(true, {
    message: 'Privacy consent is required to submit your request.',
  }),
  website: z.string().max(0).optional(), // honeypot spam check
});

export const customInquirySchema = z.object({
  gloveCategory: z.string().trim().min(2).max(120),
  preferredMaterial: z.string().trim().min(2).max(200),
  designRequirements: z.string().trim().min(4).max(2000),
  color: z.string().trim().min(1).max(100),
  stitching: z.string().trim().max(200).default('Standard double stitching'),
  fittings: z.string().trim().max(200).default('Elasticated / Velcro wrist'),
  leatherFinishing: z.string().trim().max(200).default('Standard drum-dyed finish'),
  sizeRange: z.string().trim().min(1).max(120),
  customBranding: z.string().trim().max(300).default('None specified'),
  packagingRequirements: z.string().trim().max(300).default('Export carton packing'),
  estimatedOrderQuantity: z.string().trim().min(1).max(100),
  specialRequirements: z.string().trim().max(2000).optional(),
  referenceFileUrl: safeUrlSchema.optional(),
  referenceFileName: z.string().trim().max(180).optional(),
  contactName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(160),
  email: z.string().trim().email(),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().min(2).max(80),
  website: z.string().max(0).optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email address is required.'),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(160).optional(),
  country: z.string().trim().max(80).optional(),
  subject: z.string().trim().min(2, 'Subject is required.').max(180),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  website: z.string().max(0).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  consent: z.literal(true, {
    message: 'Consent is required to subscribe.',
  }),
});

export const exhibitionSchema = z.object({
  title: z.string().trim().min(2).max(160),
  country: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  venue: z.string().trim().min(2).max(160),
  hallBooth: z.string().trim().max(100).optional(),
  startDate: z.string().trim().min(4),
  endDate: z.string().trim().min(4),
  description: z.string().trim().min(5).max(2000),
  image: safeUrlSchema.default(''),
  gallery: z.array(safeUrlSchema).default([]),
  externalLink: safeUrlSchema.optional(),
  isFeaturedAnnouncement: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const certificateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  issuingOrganization: z.string().trim().min(2).max(160),
  scope: z.string().trim().min(2).max(300),
  issueDate: z.string().trim().optional(),
  expiryDate: z.string().trim().optional(),
  thumbnail: safeUrlSchema.default(''),
  pdfUrl: safeUrlSchema.refine((v) => v.length > 0, 'PDF document URL is required.'),
  verifiedLabel: z.string().trim().max(100).optional(),
  isSampleData: z.boolean().optional(),
  active: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const catalogSchema = z.object({
  title: z.string().trim().min(2).max(160),
  edition: z.string().trim().min(1).max(80),
  year: z.coerce.number().int().min(2000).max(2100),
  description: z.string().trim().max(1000).default(''),
  coverImage: safeUrlSchema.default(''),
  pdfUrl: safeUrlSchema.refine((v) => v.length > 0, 'Catalog PDF URL is required.'),
  isCurrent: z.boolean().default(false),
  pageCount: z.coerce.number().int().min(1).max(2000).optional(),
  active: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200),
  intro: z.string().trim().max(1500),
  address: z.string().trim().max(300),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  email: z.string().trim().email(),
  salesEmail: z.string().trim().email(),
  phone: z.string().trim().max(60),
  whatsapp: z.string().trim().max(40).optional(),
  businessHours: z.string().trim().max(200),
  mapEmbedQuery: z.string().trim().max(250),
  socialLinks: z.object({
    linkedin: safeUrlSchema.optional(),
    facebook: safeUrlSchema.optional(),
    instagram: safeUrlSchema.optional(),
    youtube: safeUrlSchema.optional(),
  }),
  sliderSettings: z.object({
    autoplayMs: z.coerce.number().int().min(2500).max(20000),
    showIndicators: z.boolean(),
    pauseOnHover: z.boolean(),
  }),
  homepageSections: z.object({
    showCategories: z.boolean(),
    showFeatured: z.boolean(),
    showCapabilities: z.boolean(),
    showCertifications: z.boolean(),
    showExhibitions: z.boolean(),
  }),
  memberships: z.array(
    z.object({
      name: z.string().trim().min(2).max(160),
      description: z.string().trim().max(400),
    })
  ),
  announcement: z.object({
    enabled: z.boolean(),
    text: z.string().trim().max(240),
    href: safeUrlSchema,
    linkLabel: z.string().trim().max(50),
  }),
  seo: z.object({
    defaultTitle: z.string().trim().max(160),
    defaultDescription: z.string().trim().max(320),
  }),
});

export const statusUpdateSchema = z.object({
  status: z.enum(['New', 'Under Review', 'Quotation Sent', 'Accepted', 'Closed']),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const messageStatusSchema = z.object({
  status: z.enum(['New', 'Read', 'Replied', 'Archived']),
});
