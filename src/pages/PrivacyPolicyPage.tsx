import React, { useEffect } from 'react';
import { ShieldCheck, ArrowLeft, Mail, MapPin, Phone, Globe } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBack?: () => void;
  supportEmail?: string;
}

const LAST_UPDATED = 'December 12, 2026';
const PRIVACY_META_DESCRIPTION =
  'Read the Dhakaiya Smoke Privacy Policy for https://www.dhakaiyasmokebd.com covering account sign-in, order details, data security, and your rights.';

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  onBack,
  supportEmail = 'mahimsarwar14@gmail.com'
}) => {
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) return;
    const previousDesc = metaDesc.getAttribute('content') || '';
    metaDesc.setAttribute('content', PRIVACY_META_DESCRIPTION);
    return () => {
      metaDesc.setAttribute('content', previousDesc);
    };
  }, []);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Top Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-bold text-amber-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Store
          </button>
          <span className="text-xs text-neutral-500">Last updated: {LAST_UPDATED}</span>
        </div>

        {/* Header Card */}
        <header className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            Privacy Policy
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Dhakaiya Smoke Privacy Policy
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            This Privacy Policy explains how <strong className="text-white">Dhakaiya Smoke</strong>{' '}
            (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) collects, uses, stores, and
            protects personal information when you visit{' '}
            <a
              href="https://www.dhakaiyasmokebd.com"
              className="text-amber-400 underline hover:text-amber-300"
            >
              https://www.dhakaiyasmokebd.com
            </a>{' '}
            or sign in to your account.
          </p>
        </header>

        {/* Policy Sections */}
        <article className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-neutral-300">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">1. Who We Are &amp; Contact Details</h2>
            <p>
              Dhakaiya Smoke operates an online retail storefront in Dhaka, Bangladesh, serving
              customers across Dhaka (including Bashundhara R/A, Mohammadpur, and Dhanmondi) and
              nationwide.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-neutral-300">
              <li className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Website: https://www.dhakaiyasmokebd.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  Email:{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-amber-400 underline hover:text-amber-300"
                  >
                    {supportEmail}
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Phone / WhatsApp: 01810955688</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Location: Dhaka, Bangladesh</span>
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">2. Information We Collect</h2>
            <p>We collect only the information needed to provide account access and fulfill orders:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-white">Google Sign-In Information:</strong> When you choose
                to sign in with Google, we receive account details permitted by your Google OAuth
                consent (such as your name, email address, and profile identifier) so we can
                authenticate you and link your customer session.
              </li>
              <li>
                <strong className="text-white">Order &amp; Delivery Details:</strong> When you place
                an order or update your profile, we collect information you provide such as your
                name, phone number, delivery address/area, selected items, and order history.
              </li>
              <li>
                <strong className="text-white">Technical &amp; Session Data:</strong> Basic session,
                browser storage, and diagnostic logs required to keep your login active, maintain your
                shopping cart, and protect the site from abuse or errors.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">3. How We Use Information</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Authenticate users and maintain secure login sessions.</li>
              <li>Process, confirm, pack, and deliver customer orders and provide support.</li>
              <li>Maintain customer order records, loyalty/account preferences, and store operations.</li>
              <li>Monitor reliability, prevent fraud or unauthorized access, and fix technical issues.</li>
            </ul>
            <p className="pt-1 text-neutral-300">
              <strong className="text-white">No Sale of Personal or Google Data:</strong> We do not
              sell, rent, or trade your personal information or Google user data to third-party data
              brokers or advertisers.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">4. Data Storage, Sharing &amp; Retention</h2>
            <p>
              We use trusted cloud and infrastructure providers—including{' '}
              <strong className="text-white">Supabase</strong> (for authentication, database, and
              storage) and our web hosting platform—to run our application securely. Information is
              shared only with service providers or delivery couriers when required to operate the
              storefront or deliver an order, or when required by applicable law.
            </p>
            <p>
              We retain account and order records only for as long as necessary to provide our
              services, resolve disputes, prevent fraud, and satisfy legal or accounting requirements.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">5. Your Rights, Access &amp; Deletion</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-white">Revoke Google Access:</strong> You can revoke Dhakaiya
                Smoke&apos;s access to your Google account at any time in your{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 underline hover:text-amber-300"
                >
                  Google Account Permissions
                </a>{' '}
                settings.
              </li>
              <li>
                <strong className="text-white">Request Data Access or Deletion:</strong> You may
                request access to, correction of, or deletion of your account data by emailing{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-amber-400 underline hover:text-amber-300"
                >
                  {supportEmail}
                </a>{' '}
                from the email address associated with your account. We will process verified
                requests within a reasonable timeframe unless retention is required by law.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">6. Age Restriction &amp; Policy Updates</h2>
            <p>
              Our storefront and products are intended only for adults of legal age in their
              jurisdiction. We may update this Privacy Policy periodically and will revise the
              &ldquo;Last updated&rdquo; date at the top of this page when changes are made.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
