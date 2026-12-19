import { ArrowLeftIcon, InstagramIcon, SnapchatIcon, TikTokIcon, WhatsAppIcon } from "./landingShared";
import type { LegalDocumentId } from "../../legal";

// Pied de page du site public — version « carte ».
//
// Le pied de page n'occupe plus toute la largeur : c'est une carte sombre posee sur la page,
// avec 24 px de marge tout autour. Deux blocs a l'interieur : une carte d'appel a l'action
// champagne, puis les colonnes et la barre du bas.
//
// La colonne « قانوني » n'est pas une decoration : l'article 9 des Conditions generales exige
// que les documents restent consultables depuis n'importe quelle page. Les liens ouvrent la
// fenetre LegalDialog au lieu de naviguer, pour qu'un client en train de reserver ne perde pas
// sa reservation en lisant les conditions.

const landingAsset = (fileName: string) => `${import.meta.env.BASE_URL}landingpage/${fileName}`;

const whatsappNumber = "96555583203";
const mapsQuery = "الكويت الفروانية شارع حبيب مناور مجمع العربيد جاليري";

/**
 * Le trajet du widget, dans un repere de 330 x 100.
 *
 * L'arc dessine et l'avion qui le suit doivent partager EXACTEMENT le meme tracé : l'un est un
 * <path> SVG, l'autre un `offset-path` CSS. Les deux lisent cette constante, et l'avion la recoit
 * en style en ligne — sinon une retouche du dessin laisserait l'avion voler a cote de sa route.
 */
const routeSize = { width: 330, height: 100 };
const routePath = "M286 66 C 226 8, 104 8, 44 66";

const quickLinks = ["الرئيسية", "رحلات العمرة", "العروض", "خدماتنا"];
const serviceLinks = ["حجز فوري", "خدمة العملاء", "النقل الداخلي", "استخراج التأشيرات"];

const socials = [
  { label: "واتساب", href: `https://wa.me/${whatsappNumber}`, icon: <WhatsAppIcon className="icon" /> },
  { label: "إنستغرام", href: "https://instagram.com/ruwadomra", icon: <InstagramIcon className="icon" /> },
  { label: "سناب شات", href: "https://snapchat.com/add/ruwadomra", icon: <SnapchatIcon className="icon" /> },
  { label: "تيك توك", href: "https://tiktok.com/@ruwadomra", icon: <TikTokIcon className="icon" /> }
];

const phones = ["+965 2228 3558", "+965 2228 3589", "+965 5558 3203", "+965 6500 2927"];

const paymentMethods = ["KNET", "VISA", "Mastercard", "Apple Pay"];

type Props = {
  onOpenLegal: (id: LegalDocumentId) => void;
  onBook?: () => void;
};

export function SiteFooter({ onOpenLegal, onBook }: Props) {
  const legalLinks: { label: string; onClick: () => void }[] = [
    { label: "الشروط والأحكام", onClick: () => onOpenLegal("terms") },
    { label: "التعديل والإلغاء والاسترداد", onClick: () => onOpenLegal("cancellation") },
    { label: "سياسة الخصوصية", onClick: () => onOpenLegal("privacy") },
    {
      label: "الشكاوى",
      onClick: () => document.getElementById("rowad-contact")?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  ];

  return (
    <footer className="rwf" id="footer">
      <div className="rwf__card">
        <span className="rwf__halo" aria-hidden="true" />
        <div className="rwf__body">


          {/* Les cinq colonnes. */}
          <div className="rwf-grid">
            <section className="rwf-brand">
              <span className="rwf-brand__head">
                <span className="rwf-brand__logo">
                  <img src={landingAsset("company-logo.png")} alt="شعار روّاد للعمرة" decoding="async" />
                </span>
                <span>
                  <b>روّاد العمرة</b>
                  <div className="rwf-brand__sub">للعمرة - الكويت</div>
                </span>
              </span>
              <p>رحلات عمرة من الكويت بأعلى معايير الراحة والثقة، من الحجز حتى العودة.</p>
              <ul className="rwf-socials">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>{social.icon}</a>
                  </li>
                ))}
              </ul>
            </section>

            <nav className="rwf-col" aria-label="روابط سريعة">
              <span className="rwf-col__title">روابط سريعة</span>
              {quickLinks.map((link) => <a href="#" key={link}>{link}</a>)}
            </nav>

            <nav className="rwf-col" aria-label="خدماتنا">
              <span className="rwf-col__title">خدماتنا</span>
              {serviceLinks.map((link) => <a href="#" key={link}>{link}</a>)}
            </nav>

            <nav className="rwf-col" aria-label="روابط قانونية">
              <span className="rwf-col__title">قانوني</span>
              {legalLinks.map((link) => (
                <button type="button" key={link.label} onClick={link.onClick}>{link.label}</button>
              ))}
            </nav>

            <section className="rwf-col rwf-contact" id="rowad-contact" aria-label="تواصل معنا">
              <span className="rwf-col__title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
                تواصل معنا
              </span>
              <a className="rwf-contact__mail" href="mailto:info@ruwadomra.com">
                <span className="rwf-contact__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
                info@ruwadomra.com
              </a>
              {/* Chaque numero est isole en lecture latine : sans cela le « + » et les chiffres
                  se reorganisent dans une page de droite a gauche. */}
              <div className="rwf-contact__phones-row">
                <span className="rwf-contact__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.46 2 2 0 0 1 3.59 1.28h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.84a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></span>
                <span className="rwf-contact__phones">
                  {phones.map((phone) => (
                    <a key={phone} dir="ltr" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                  ))}
                </span>
              </div>
              <a
                className="rwf-contact__address"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className="rwf-contact__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
                الكويت، الفروانية، شارع حبيب مناور — مجمّع العربيد جاليري، مكتب 5
                <span className="rwf-contact__out" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8 16L16 8M9 8h7v7" />
                  </svg>
                </span>
              </a>
            </section>
          </div>

          {/* Barre du bas. */}
          <div className="rwf-bottom">
            <span>
              © 2026 روّاد للعمرة · دولة الكويت ·{" "}
              <button type="button" onClick={() => onOpenLegal("company")}>بيانات الشركة</button>
            </span>
            <span className="rwf-pay">
              {paymentMethods.map((method) => <em key={method}>{method}</em>)}
            </span>
          </div>

        </div>
      </div>
    </footer>
  );
}
