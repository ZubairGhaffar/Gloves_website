import { useEffect } from 'react';

interface DynamicSEOProps {
  title: string;
  description?: string;
}

export function DynamicSEO({ title, description }: DynamicSEOProps) {
  useEffect(() => {
    const fullTitle = title.includes('WGM Safety Supplies') ? title : `${title} | WGM Safety Supplies`;
    document.title = fullTitle;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);
  }, [title, description]);

  return null;
}
