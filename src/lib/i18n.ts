import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      nav: {
        home: 'Home',
        products: 'Products',
        about: 'About Us',
        custom: 'Custom Mfg',
        exhibitions: 'Exhibitions',
        certificates: 'Certificates',
        catalog: 'Catalog',
        contact: 'Contact',
        requestQuote: 'Request a Quote',
        search: 'Search products',
        basket: 'Quotation basket',
      },
      sections: {
        exploreRange: 'Explore Our Glove Range',
        exploreSub: 'Ten specialized industrial glove families manufactured for global wholesale distributors and safety buyers.',
        featuredTitle: 'Featured Products',
        featuredSub: 'Selected export lines available for bulk quotation and private-label customization.',
        viewAllProducts: 'View All Products',
        addToQuote: 'Add to Quote',
        viewDetails: 'View Details',
      },
    },
  },
  de: {
    translation: {
      nav: {
        home: 'Startseite',
        products: 'Produkte',
        about: 'Über uns',
        custom: 'Sonderanfertigung',
        exhibitions: 'Messen',
        certificates: 'Zertifikate',
        catalog: 'Katalog',
        contact: 'Kontakt',
        requestQuote: 'Angebot anfordern',
        search: 'Produkte suchen',
        basket: 'Anfragekorb',
      },
      sections: {
        exploreRange: 'Entdecken Sie unser Handschuhsortiment',
        exploreSub: 'Zehn spezialisierte Arbeitshandschuh-Kategorien für den internationalen Großhandel.',
        featuredTitle: 'Ausgewählte Produkte',
        featuredSub: 'Exportlinien für Großanfragen und Eigenmarken-Fertigung.',
        viewAllProducts: 'Alle Produkte ansehen',
        addToQuote: 'Zur Anfrage',
        viewDetails: 'Details ansehen',
      },
    },
  },
  fr: {
    translation: {
      nav: {
        home: 'Accueil',
        products: 'Produits',
        about: 'À propos',
        custom: 'Sur mesure',
        exhibitions: 'Salons',
        certificates: 'Certificats',
        catalog: 'Catalogue',
        contact: 'Contact',
        requestQuote: 'Demander un devis',
        search: 'Rechercher',
        basket: 'Panier de devis',
      },
      sections: {
        exploreRange: 'Découvrez notre gamme de gants',
        exploreSub: 'Dix catégories de gants industriels fabriquées pour la distribution mondiale.',
        featuredTitle: 'Produits vedettes',
        featuredSub: 'Sélection disponible pour devis en gros et fabrication OEM.',
        viewAllProducts: 'Voir tous les produits',
        addToQuote: 'Ajouter au devis',
        viewDetails: 'Voir détails',
      },
    },
  },
  es: {
    translation: {
      nav: {
        home: 'Inicio',
        products: 'Productos',
        about: 'Nosotros',
        custom: 'Fabricación',
        exhibitions: 'Ferias',
        certificates: 'Certificados',
        catalog: 'Catálogo',
        contact: 'Contacto',
        requestQuote: 'Solicitar cotización',
        search: 'Buscar productos',
        basket: 'Cesta de cotización',
      },
      sections: {
        exploreRange: 'Explore nuestra gama de guantes',
        exploreSub: 'Diez familias de guantes industriales para distribuidores internacionales.',
        featuredTitle: 'Productos destacados',
        featuredSub: 'Líneas seleccionadas para cotización al por mayor y marca privada.',
        viewAllProducts: 'Ver todos los productos',
        addToQuote: 'Añadir a cotización',
        viewDetails: 'Ver detalles',
      },
    },
  },
  ar: {
    translation: {
      nav: {
        home: 'الرئيسية',
        products: 'المنتجات',
        about: 'من نحن',
        custom: 'تصنيع مخصص',
        exhibitions: 'المعارض',
        certificates: 'الشهادات',
        catalog: 'الكتالوج',
        contact: 'اتصل بنا',
        requestQuote: 'طلب عرض سعر',
        search: 'بحث عن المنتجات',
        basket: 'سلة طلب الأسعار',
      },
      sections: {
        exploreRange: 'استكشف مجموعة القفازات',
        exploreSub: 'عشر فئات متخصصة من قفازات السلامة الصناعية للموزعين العالميين.',
        featuredTitle: 'منتجات مميزة',
        featuredSub: 'منتجات مختارة متاحة لطلبات الجملة والتصنيع للعلامات الخاصة.',
        viewAllProducts: 'عرض جميع المنتجات',
        addToQuote: 'أضف لعرض السعر',
        viewDetails: 'عرض التفاصيل',
      },
    },
  },
};

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English', dir: 'ltr' as const },
  { code: 'de', label: 'DE', name: 'Deutsch', dir: 'ltr' as const },
  { code: 'fr', label: 'FR', name: 'Français', dir: 'ltr' as const },
  { code: 'es', label: 'ES', name: 'Español', dir: 'ltr' as const },
  { code: 'ar', label: 'AR', name: 'العربية', dir: 'rtl' as const },
];

export function applyDocumentDirection(langCode: string) {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
  if (typeof document !== 'undefined') {
    document.documentElement.lang = found.code;
    document.documentElement.dir = found.dir;
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
