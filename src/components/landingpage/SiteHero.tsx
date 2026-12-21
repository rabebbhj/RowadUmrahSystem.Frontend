import { ArrowLeftIcon, CalendarIcon, MosqueIcon, SearchIcon, UsersIcon, HeadsetIcon, GlobeIcon } from "./landingShared";

// Hero section : fond clair avec image Kaaba, layout centre, barre de recherche claire.
// La navigation est conservee en haut pour permettre l'acces aux sections.

const landingAsset = (fileName: string) => `${import.meta.env.BASE_URL}landingpage/${fileName}`;

const navLinks = [
  { label: "الرئيسية", target: "globalview" },
  { label: "الباقات", target: "gv-packages" },
  { label: "عمرة البدل", target: "gv-packages" },
  { label: "خدماتنا", target: "gv-our-services" },
  { label: "من نحن", target: "rowad-contact" },
  { label: "تواصل", target: "rowad-contact" }
];

const assurances = [
  { label: "خدمات موثوقة", icon: <UsersIcon className="icon" /> },
  { label: "فنادق قريبة من الحرم", icon: <MosqueIcon className="icon" /> },
  { label: "دعم على مدار الساعة", icon: <HeadsetIcon className="icon" /> }
];

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

type Props = {
  onBook: () => void;
  nextDepartureLabel: string | null;
  language: string;
  onLanguageChange: (value: string) => void;
  languages: { value: string; label: string }[];
};

export function SiteHero({ onBook, language, onLanguageChange, languages }: Props) {
  return (
    <section className="rwh" id="globalview">
      {/* Image Kaaba en arriere-plan, fondue dans le fond creme. */}
      <div className="rwh__bg" aria-hidden="true">
        <img src={landingAsset("hero-kaaba-premium.webp")} alt="" decoding="async" />
      </div>
      <span className="rwh__overlay" aria-hidden="true" />

      {/* Ornements dores aux coins. */}
      <span className="rwh__corner rwh__corner--tr" aria-hidden="true" />
      <span className="rwh__corner rwh__corner--bl" aria-hidden="true" />

      {/* ===== Barre de navigation ===== */}
      <nav className="rwh-nav" aria-label="التنقل الرئيسي">
        <span className="rwh-nav__brand">
          <span className="rwh-nav__name">
            <b>روّاد العمرة</b>
            <span>الكويت</span>
          </span>
        </span>

        <span className="rwh-nav__links">
          {navLinks.map((link, index) => (
            <button
              type="button"
              key={link.label}
              className={index === 0 ? "is-current" : ""}
              onClick={() => scrollTo(link.target)}
            >
              {link.label}
            </button>
          ))}
        </span>

        <span className="rwh-nav__actions">
          <label className="rwh-nav__lang">
            <GlobeIcon className="icon" />
            <select value={language} onChange={(e) => onLanguageChange(e.target.value)} aria-label="اختيار اللغة">
              {languages.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
          <button type="button" className="rwh-nav__book" onClick={onBook}>
            احجز الآن
            <span className="rwh-nav__arrow"><ArrowLeftIcon className="icon" /></span>
          </button>
        </span>
      </nav>

      {/* ===== Contenu centre ===== */}
      <div className="rwh-center">

        {/* Logo / identite visuelle */}
        <div className="rwh-brand">
          <span className="rwh-brand__logo">
            <img src={landingAsset("company-logo.png")} alt="" decoding="async" aria-hidden="true" />
          </span>
          <span className="rwh-brand__name">رواد العمرة</span>
          <span className="rwh-brand__en">RUWAD UMRAH</span>
          <span className="rwh-brand__sep">
            <span className="rwh-brand__line" />
            <span className="rwh-brand__diamond">◆</span>
            <span className="rwh-brand__line" />
          </span>
        </div>

        {/* Titre principal */}
        <h1 className="rwh-title">
          رحلة إيمانية <strong>إلى بيت الله الحرام</strong>
        </h1>


        {/* Barre de recherche claire */}
        <div className="rwh-search">
          <button type="button" className="rwh-search__field" onClick={onBook}>
            <span className="rwh-search__icon"><MosqueIcon className="icon" /></span>
            <span className="rwh-search__text">
              <span>الباقة</span>
              <b>اختر باقات ▾</b>
            </span>
          </button>
          <button type="button" className="rwh-search__field" onClick={onBook}>
            <span className="rwh-search__icon"><CalendarIcon className="icon" /></span>
            <span className="rwh-search__text">
              <span>تاريخ السفر</span>
              <b>اختر التاريخ ▾</b>
            </span>
          </button>
          <button type="button" className="rwh-search__field" onClick={onBook}>
            <span className="rwh-search__icon"><UsersIcon className="icon" /></span>
            <span className="rwh-search__text">
              <span>المسافرون</span>
              <b>حدّد العدد ▾</b>
            </span>
          </button>
          <button type="button" className="rwh-search__go" onClick={onBook}>
            <SearchIcon className="icon" />
            ابحث عن رحلة
          </button>
        </div>

        {/* Garanties en bas */}
        <div className="rwh-assurances">
          {assurances.map((item, index) => (
            <span key={item.label} className={`rwh-assurances__item${index > 0 ? " rwh-assurances__item--sep" : ""}`}>
              <span className="rwh-assurances__icon">{item.icon}</span>
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* ===== Transition basse ===== */}
      <div className="rwh-transition" aria-hidden="true">
        <svg className="rwh-transition__svg" viewBox="0 0 1440 170" preserveAspectRatio="none">
          <defs>
            <linearGradient id="rwEdge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#D4AE62" stopOpacity="0" />
              <stop offset="0.3" stopColor="#D4AE62" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#F6E3B0" />
              <stop offset="0.7" stopColor="#D4AE62" stopOpacity="0.9" />
              <stop offset="1" stopColor="#D4AE62" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 140 Q720 0 1440 140 L1440 170 L0 170 Z" fill="#F7F3EC" />
          <path d="M0 140 Q720 0 1440 140" fill="none" stroke="url(#rwEdge)" strokeWidth="1.6" />
          <path className="rwh-transition__dash" d="M0 142 Q720 2 1440 142" fill="none" stroke="#D4AE62" strokeOpacity="0.45" strokeDasharray="2 9" />
        </svg>
        <span className="rwh-transition__glow" />
        <span className="rwh-transition__spark" />
        <button type="button" className="rwh-transition__cue" onClick={() => scrollTo("gv-packages")} aria-label="اكتشف باقاتنا">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <polyline points="6,9 18,21 30,9"  stroke="#B78632" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="6,19 18,31 30,19" stroke="#B78632" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"/>
          </svg>
        </button>
      </div>
    </section>
  );
}
