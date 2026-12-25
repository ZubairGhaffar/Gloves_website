import { Breadcrumbs } from '../components/Breadcrumbs';
import { DynamicSEO } from '../components/DynamicSEO';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';

  return (
    <>
      <DynamicSEO title={title} description={`${title} for WGM Safety Supplies B2B industrial safety gloves website.`} />
      <section className="bg-[#101820] text-white industrial-grid py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: title }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4">{title}</h1>
        </div>
      </section>
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 p-8 sm:p-10 space-y-6 text-sm text-slate-700 leading-relaxed">
          {isPrivacy ? (
            <>
              <p>
                WGM Safety Supplies respects your business privacy. Information submitted through quotation requests, custom manufacturing inquiries, contact forms, or newsletter signups is stored strictly to respond to your B2B procurement requests and send requested catalog communications.
              </p>
              <h2 className="font-display text-2xl font-bold text-[#101820]">Data We Collect</h2>
              <p>
                We collect contact details (name, company name, business email, phone number, country), selected glove SKUs, quantities, and optional uploaded technical specification files voluntarily provided by you.
              </p>
              <h2 className="font-display text-2xl font-bold text-[#101820]">Newsletter Unsubscribe &amp; Removal</h2>
              <p>
                You may unsubscribe from trade updates at any time using the footer unsubscribe control or by contacting info@zenthent.com.
              </p>
            </>
          ) : (
            <>
              <p>
                Product entries, downloadable sample PDFs, and preliminary descriptions presented on this site serve for B2B inquiry purposes. Final product specifications, materials, test certifications, MOQ, Incoterms (FOB/CIF), and lead times are confirmed solely via written quotation issued by WGM Safety Supplies.
              </p>
              <h2 className="font-display text-2xl font-bold text-[#101820]">No Online Payment Processing</h2>
              <p>
                Submitting a quotation basket or custom manufacturing request does not constitute a binding purchase order or online payment transaction.
              </p>
              <h2 className="font-display text-2xl font-bold text-[#101820]">Intellectual Property</h2>
              <p>
                All brand marks, product photographs, and custom specifications remain the property of their respective owners.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
