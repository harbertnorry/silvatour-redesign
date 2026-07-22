import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, CalendarDays, Clock, Mail, MapPin, Menu, Phone, Send, X } from "lucide-react";
import "./styles.css";

const SiteDataContext = createContext(null);

function useSiteData() {
  const data = useContext(SiteDataContext);
  if (!data) throw new Error("Site data has not loaded");
  return data;
}

function useRoute() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (href) => {
    if (!href.startsWith("/")) return;
    window.history.pushState({}, "", href);
    setPath(window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return [path, navigate];
}

function SmartLink({ href, navigate, children, className, onClick, ...props }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (href?.startsWith("/")) {
          event.preventDefault();
          navigate(href);
        }
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

function NavItems({ items, navigate, onNavigate }) {
  return items.map((item) => {
    if (item.group) {
      return (
        <p className="nav-section-label" key={item.label}>
          {item.label}
        </p>
      );
    }

    if (item.children) {
      return (
        <div className="nav-group" key={item.label}>
          <span>{item.label}</span>
          <div className="nav-menu">
            <NavItems items={item.children} navigate={navigate} onNavigate={onNavigate} />
          </div>
        </div>
      );
    }

    return (
      <SmartLink key={item.path} href={item.path} navigate={navigate} onClick={onNavigate}>
        {item.label}
      </SmartLink>
    );
  });
}

function flattenNav(items) {
  return items.flatMap((item) => {
    if (item.group) return [];
    if (item.children) return flattenNav(item.children);
    return item.path ? [item] : [];
  });
}

function Header({ navigate }) {
  const data = useSiteData();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <SmartLink href="/" navigate={navigate} className="brand" aria-label="Silva Tour Pantanal home">
        <img src={data.logo} alt="Silva Tour Pantanal" />
      </SmartLink>
      <button className="menu-toggle" onClick={() => setOpen(true)} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <nav className="desktop-nav" aria-label="Primary navigation">
        <NavItems items={data.nav} navigate={navigate} />
      </nav>
      <SmartLink href="/pantanal-agency-contact/" navigate={navigate} className="header-cta">
        Contact
      </SmartLink>
      <div className={`mobile-panel ${open ? "is-open" : ""}`} role="dialog" aria-modal="true">
        <button className="panel-close" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={22} />
        </button>
        {data.nav.map((item) => (
          <div className="mobile-group" key={item.label}>
            {item.children ? (
              <>
                <p>{item.label}</p>
                <NavItems items={item.children} navigate={navigate} onNavigate={() => setOpen(false)} />
              </>
            ) : (
              <SmartLink href={item.path} navigate={navigate} onClick={() => setOpen(false)}>
                {item.label}
              </SmartLink>
            )}
          </div>
        ))}
      </div>
    </header>
  );
}

function ScrollReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  });
  return null;
}

function SectionIntro({ eyebrow, title, children }) {
  return (
    <div className="section-intro" data-reveal>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children && <div className="section-copy">{children}</div>}
    </div>
  );
}

function HomePage({ navigate }) {
  const data = useSiteData();
  const { home } = data;

  return (
    <>
      <section className="hero">
        <img src={home.heroImage} alt="" className="hero-image" fetchPriority="high" />
        <div className="hero-overlay" />
        <div className="hero-content" data-reveal>
          <p className="eyebrow">{home.heroEyebrow}</p>
          <h1>{home.heroTitle}</h1>
          <p>{home.intro}</p>
          <SmartLink href="/pantanal-agency-contact/" navigate={navigate} className="button light">
            Contact us <ArrowRight size={18} />
          </SmartLink>
        </div>
      </section>

      <main>
        <section className="split-section">
          <SectionIntro eyebrow="Silva Tour Pantanal" title="Pantanal Tour">
            <p>{home.intro}</p>
          </SectionIntro>
          <div className="image-stack" data-reveal>
            {home.galleryImages.slice(0, 3).map((image, index) => (
              <img key={image} src={image} alt="" loading="lazy" className={`stack-${index + 1}`} />
            ))}
          </div>
        </section>

        <section className="band">
          <SectionIntro eyebrow="Itineraries" title="Pantanal tour options" />
          <div className="tour-grid">
            {home.tours.map((tour) => (
              <article className="tour-card" key={tour.title} data-reveal>
                <SmartLink href={tour.path} navigate={navigate} aria-label={tour.title}>
                  <img src={tour.image} alt="" loading="lazy" />
                  <div>
                    <h3>{tour.title}</h3>
                    <p>{tour.description}</p>
                    <span>Read more <ArrowRight size={15} /></span>
                  </div>
                </SmartLink>
              </article>
            ))}
          </div>
        </section>

        <section className="editorial-section">
          <SectionIntro eyebrow="Pantanal Tour" title="How the tours are organized" />
          <div className="editorial-grid">
            {home.experienceBlocks.slice(0, 4).map((block) => (
              <article className="text-panel" key={block.title} data-reveal>
                <h3>{block.title}</h3>
                {block.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </article>
            ))}
          </div>
        </section>

        <section className="gallery-section">
          <SectionIntro eyebrow="Wildlife" title="Wildlife gallery" />
          <div className="gallery-grid">
            {home.galleryImages.map((image, index) => (
              <figure className={index % 5 === 0 ? "wide" : ""} key={image} data-reveal>
                <img src={image} alt="" loading="lazy" />
              </figure>
            ))}
          </div>
        </section>

        {home.testimonials.length > 0 && (
          <section className="quote-section">
            <SectionIntro eyebrow="Testimonials" title="Testimonials" />
            {home.testimonials.map((quote) => (
              <blockquote key={quote} data-reveal>{quote}</blockquote>
            ))}
          </section>
        )}

        <section className="about-strip">
          <img src={home.about.image} alt="" loading="lazy" />
          <div data-reveal>
            <p className="eyebrow">About us</p>
            <h2>{home.about.title}</h2>
            <p>{home.about.excerpt}</p>
            <SmartLink href={home.about.path} navigate={navigate} className="button dark">
              Read more <ArrowRight size={18} />
            </SmartLink>
          </div>
        </section>

        <section className="band pale">
          <SectionIntro eyebrow="Pantanal news" title="Wildlife and travel notes" />
          <div className="post-grid">
            {home.biologyPosts.map((post) => (
              <RecordCard key={post.id} record={post} navigate={navigate} />
            ))}
          </div>
        </section>

        <ContactPanel navigate={navigate} />
      </main>
    </>
  );
}

function RecordCard({ record, navigate }) {
  return (
    <article className="record-card" data-reveal>
      <SmartLink href={record.path} navigate={navigate}>
        {record.featuredImage && <img src={record.featuredImage} alt="" loading="lazy" />}
        <div>
          <p className="eyebrow">{record.type === "post" ? "Pantanal news" : "Silva Tour Pantanal"}</p>
          <h3>{record.title}</h3>
          {record.excerpt && <p>{record.excerpt}</p>}
          <span>Read more <ArrowRight size={15} /></span>
        </div>
      </SmartLink>
    </article>
  );
}

function ListingPage({ page, records, navigate }) {
  return (
    <main className="page-shell">
      <PageHero record={page} />
      <section className="content-section">
        <div className="content-flow" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
      </section>
      <section className="band pale related-band">
        <SectionIntro eyebrow="Pantanal news" title="Posts" />
        <div className="post-grid">
          {records.map((record) => (
            <RecordCard key={record.id} record={record} navigate={navigate} />
          ))}
        </div>
      </section>
    </main>
  );
}

function DetailPage({ record }) {
  return (
    <main className="page-shell">
      <PageHero record={record} />
      <section className="content-section">
        <div className="content-flow" dangerouslySetInnerHTML={{ __html: record.contentHtml }} />
      </section>
    </main>
  );
}

function ContactPage({ record }) {
  const data = useSiteData();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const submitContact = (event) => {
    event.preventDefault();
    const body = [
      `Name: ${form.firstName} ${form.lastName}`.trim(),
      `E-mail: ${form.email}`,
      `Phone: ${form.phone}`,
      "",
      form.message,
    ].join("\n");
    window.location.href = `mailto:${data.footer.email}?subject=Pantanal agency contact&body=${encodeURIComponent(body)}`;
  };

  return (
    <main className="page-shell contact-page">
      <PageHero record={record} />
      <section className="contact-experience">
        <div className="contact-copy" data-reveal>
          <p className="eyebrow">Contact us</p>
          <h2>Contact us</h2>
          <p>
            For a reservation with our Pantanal agency or questions, contact us by e-mail, phone or fill in the form.
          </p>
          <div className="contact-methods">
            {data.footer.phones.map((phone) => (
              <a key={phone} href={`https://api.whatsapp.com/send?l=pt_BR&phone=${phone.replace(/\D/g, "")}`}>
                <Phone size={18} />
                <span>{phone}</span>
              </a>
            ))}
            <a href={`mailto:${data.footer.email}`}>
              <Mail size={18} />
              <span>{data.footer.email}</span>
            </a>
          </div>
          <div className="contact-meta">
            <div>
              <Clock size={18} />
              <div>
                <h3>Opening hours</h3>
                {data.footer.hours.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            <div>
              <MapPin size={18} />
              <div>
                <h3>Silva Tour Pantanal</h3>
                {data.footer.company.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <form className="premium-form" onSubmit={submitContact} data-reveal>
          <div className="form-row">
            <label>
              <span>First</span>
              <input type="text" value={form.firstName} onChange={updateField("firstName")} required />
            </label>
            <label>
              <span>Last</span>
              <input type="text" value={form.lastName} onChange={updateField("lastName")} required />
            </label>
          </div>
          <label>
            <span>E-mail</span>
            <input type="email" value={form.email} onChange={updateField("email")} required />
          </label>
          <label>
            <span>Phone</span>
            <input type="tel" value={form.phone} onChange={updateField("phone")} />
          </label>
          <label>
            <span>Message</span>
            <textarea value={form.message} onChange={updateField("message")} required rows={7} />
          </label>
          <button type="submit">
            Submit <Send size={17} />
          </button>
        </form>
      </section>
      <section className="content-section contact-original">
        <div className="content-flow" dangerouslySetInnerHTML={{ __html: record.contentHtml.replace(/<form[\s\S]*?<\/form>/i, "") }} />
      </section>
    </main>
  );
}

function NotFoundPage({ navigate }) {
  const data = useSiteData();
  return (
    <main className="not-found">
      <div>
        <p className="eyebrow">Page not found</p>
        <h1>Silva Tour Pantanal</h1>
        <p>The requested page is not available in the current website content.</p>
        <div className="not-found-links">
          {flattenNav(data.nav).slice(0, 6).map((item) => (
            <SmartLink key={item.path} href={item.path} navigate={navigate}>
              {item.label}
            </SmartLink>
          ))}
        </div>
      </div>
    </main>
  );
}

function PageHero({ record }) {
  return (
    <section className="page-hero">
      {record.featuredImage && <img src={record.featuredImage} alt="" />}
      <div className="page-hero-content" data-reveal>
        <p className="eyebrow">{record.type === "post" ? "Pantanal news" : "Silva Tour Pantanal"}</p>
        <h1>{record.title}</h1>
        {record.excerpt && <p>{record.excerpt}</p>}
        {record.type === "post" && (
          <span className="date-chip">
            <CalendarDays size={16} /> {new Date(record.date).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}
          </span>
        )}
      </div>
    </section>
  );
}

function ContactPanel({ navigate }) {
  const data = useSiteData();
  return (
    <section className="contact-panel" data-reveal>
      <div>
        <p className="eyebrow">Contact us</p>
        <h2>{data.home.contact.title}</h2>
        <p>{data.home.contact.excerpt}</p>
      </div>
      <div className="contact-actions">
        <a href={`tel:${data.footer.phone.replace(/[^+\d]/g, "")}`}>
          <Phone size={18} /> {data.footer.phone}
        </a>
        <a href={`mailto:${data.footer.email}`}>
          <Mail size={18} /> {data.footer.email}
        </a>
        <SmartLink href={data.home.contact.path} navigate={navigate}>
          Contact page <ArrowRight size={18} />
        </SmartLink>
      </div>
    </section>
  );
}

function Footer({ navigate }) {
  const data = useSiteData();
  const footerLinks = flattenNav(data.nav).filter((item) =>
    ["/", "/pantanal-guide/", "/pantanal_trip/", "/jaguar-expeditions/", "/pantanal-safari-news/", "/pantanal-agency-contact/"].includes(item.path),
  );

  return (
    <footer className="site-footer">
      <div>
        <img src={data.logo} alt="Silva Tour Pantanal" />
        <p>{data.footer.phone}</p>
        <p>{data.footer.email}</p>
      </div>
      <div>
        <h2>Opening hours</h2>
        {data.footer.hours.map((line) => <p key={line}>{line}</p>)}
      </div>
      <div>
        <h2>Silva Tour Pantanal</h2>
        {data.footer.company.slice(1).map((line) => <p key={line}>{line}</p>)}
      </div>
      <div>
        <h2>Pages</h2>
        {footerLinks.map((item) => (
          <SmartLink key={item.path} href={item.path} navigate={navigate}>{item.label}</SmartLink>
        ))}
      </div>
      <p className="copyright">©Silva Tour Pantanal 2023. Todos os direitos Reservados | Website criado por Virtunet |</p>
    </footer>
  );
}

function App() {
  const data = useSiteData();
  const allRecords = useMemo(() => [...data.pages, ...data.posts], [data.pages, data.posts]);
  const [path, navigate] = useRoute();
  const rawPath = path.endsWith("/") ? path : `${path}/`;
  const normalizedPath = data.aliases?.[rawPath] || rawPath;
  const current = useMemo(
    () => allRecords.find((record) => record.path === normalizedPath),
    [allRecords, normalizedPath],
  );
  const newsPage = data.pages.find((page) => page.slug === "pantanal-safari-news");

  return (
    <>
      <ScrollReveal />
      <Header navigate={navigate} />
      {normalizedPath === "/" ? (
        <HomePage navigate={navigate} />
      ) : current?.slug === "pantanal-safari-news" ? (
        <ListingPage page={newsPage} records={data.posts} navigate={navigate} />
      ) : current?.slug === "pantanal-agency-contact" ? (
        <ContactPage record={current} />
      ) : current ? (
        <DetailPage record={current} />
      ) : (
        <NotFoundPage navigate={navigate} />
      )}
      <Footer navigate={navigate} />
      <button className="top-button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">
        ↑
      </button>
    </>
  );
}

function AppContainer() {
  const [siteData, setSiteData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}siteData.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Failed to load site data: ${response.status}`);
        return response.json();
      })
      .then(setSiteData)
      .catch(setError);
  }, []);

  if (error) {
    return (
      <main className="load-state">
        <h1>Silva Tour Pantanal</h1>
        <p>{error.message}</p>
      </main>
    );
  }

  if (!siteData) {
    return (
      <main className="load-state">
        <h1>Silva Tour Pantanal</h1>
      </main>
    );
  }

  return (
    <SiteDataContext.Provider value={siteData}>
      <App />
    </SiteDataContext.Provider>
  );
}

createRoot(document.getElementById("root")).render(<AppContainer />);
