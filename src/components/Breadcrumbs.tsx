import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items, dark = false }: { items: BreadcrumbItem[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs font-medium">
      <ol className={`flex flex-wrap items-center gap-2 ${dark ? 'text-white/65' : 'text-slate-500'}`}>
        <li>
          <Link to="/" className={`transition-colors ${dark ? 'hover:text-white' : 'hover:text-[#101820]'}`}>
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`transition-colors ${dark ? 'hover:text-white' : 'hover:text-[#101820]'}`}
                >
                  {item.label}
                </Link>
              ) : (
                <span className={dark ? 'text-white' : 'text-[#101820]'} aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
