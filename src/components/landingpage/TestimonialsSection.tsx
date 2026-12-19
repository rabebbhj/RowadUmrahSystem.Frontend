const testimonials = [
  {
    id: 1,
    name: "أبو محمد العتيبي",
    country: "معتمر من الكويت",
    text: "كانت رحلتنا مع رواد مريحة ومنظمة بكل التقاصيل، كل شيء كان منظماً ومريحاً. شكراً لفريق رواد على الاهتمام والمتابعة.",
    initials: "أع",
  },
  {
    id: 2,
    name: "فاطمة عبد الرحمن",
    country: "معتمرة من السعودية",
    text: "الخدمة الراقية والاهتمام بالتفاصيل جعل رحلتي لا تُنسى. التطبيق كان دليلي طوال الوقت وأشعرني بالأمان.",
    initials: "فع",
  },
  {
    id: 3,
    name: "خالد إبراهيم النجدي",
    country: "معتمر من الإمارات",
    text: "منذ اللحظة الأولى والتعامل كان احترافياً. الحجز كان سلساً والإقامة فاخرة. تجربة روحانية لا تُنسى.",
    initials: "خن",
  },
  {
    id: 4,
    name: "مريم يوسف الأنصاري",
    country: "معتمرة من قطر",
    text: "كانت رحلتي الأولى للعمرة والدعم المستمر عبر التطبيق أشعرني بالأمان. كل شيء كان منظماً بدقة.",
    initials: "مي",
  },
  {
    id: 5,
    name: "عمر سعد الدوسري",
    country: "معتمر من البحرين",
    text: "من التأشيرة إلى الإقامة وحتى الإرشاد الديني، كل شيء كان على أعلى مستوى. أنصح بشدة برواد.",
    initials: "عد",
  },
];

// Duplicate for seamless loop
const loopItems = [...testimonials, ...testimonials];

export function TestimonialsSection() {
  return (
    <section className="tst-section" aria-label="آراء عملائنا">
      {/* ---- Header ---- */}
      <div className="tst-header" dir="rtl">
        <div className="tst-header__icon-row" aria-hidden="true">
          <span className="tst-header__line" />
          <svg className="tst-header__kaaba" viewBox="0 0 48 56" fill="none">
            <rect x="4" y="18" width="40" height="34" rx="3" fill="#CBA34D" opacity=".15" stroke="#CBA34D" strokeWidth="1.5" />
            <rect x="10" y="24" width="28" height="20" rx="2" fill="#CBA34D" opacity=".25" stroke="#CBA34D" strokeWidth="1.2" />
            <path d="M24 2 L38 14 H10 Z" fill="#CBA34D" opacity=".6" />
            <path d="M14 44 h20" stroke="#CBA34D" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M14 38 h20" stroke="#CBA34D" strokeWidth="1" strokeLinecap="round" opacity=".5" />
            <path d="M17 24 v20 M31 24 v20" stroke="#CBA34D" strokeWidth="1" opacity=".4" />
          </svg>
          <span className="tst-header__line" />
        </div>
        <h2 className="tst-title">ماذا يقول عملاؤنـا؟</h2>
        <p className="tst-subtitle">تجارب حقيقية من معتمرينا</p>
      </div>

      {/* ---- Marquee band (left half) ---- */}
      <div className="tst-body">
        <div className="tst-marquee-wrap" aria-hidden="true">
        <div className="tst-marquee-track">
          {loopItems.map((t, i) => (
            <div className="tst-card-wrap" key={`${t.id}-${i}`}>
          <div className="tst-card" dir="rtl">
              <div className="tst-quote-badge">
                <svg viewBox="0 0 24 20" fill="currentColor">
                  <path d="M0 20V12.5C0 7.833 2.5 4 7.5 1.111L9.167 3.333C6.5 4.778 5 7.111 4.667 10H8.333V20H0ZM15 20V12.5C15 7.833 17.5 4 22.5 1.111L24.167 3.333C21.5 4.778 20 7.111 19.667 10H23.333V20H15Z" />
                </svg>
              </div>
              <div className="tst-card-stars">
                {[1,2,3,4,5].map((s) => (
                  <svg key={s} className="tst-star" viewBox="0 0 20 20">
                    <path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.27l-4.94 2.43.94-5.49-4-3.9 5.53-.8z" />
                  </svg>
                ))}
              </div>
              <p className="tst-text">{t.text}</p>
              <div className="tst-person">
                <div className="tst-avatar">{t.initials}</div>
                <div className="tst-person-info">
                  <span className="tst-name">{t.name}</span>
                  <span className="tst-country">{t.country}</span>
                </div>
              </div>
            </div>
            </div>
          ))}
        </div>
        </div>
        <div className="tst-photo-side" aria-hidden="true" />
      </div>

    </section>
  );
}
