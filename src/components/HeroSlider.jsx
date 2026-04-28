// src/components/HeroSlider.jsx
import { useState, useEffect, useRef } from "react";
import { useT } from "../i18n/translations";

export default function HeroSlider({ language = "en" }) {
  const t = useT(language);
  const AUTO_SLIDE_MS = 3000;

  const heroUi =
    language === "ke"
      ? {
          eyebrow: "Bidhaa bora za kila siku, zimepangwa vizuri",
          trust: ["Ubora wa shambani", "Uwasilishaji wa haraka", "Bei nzuri kila siku"],
          secondaryCta: "Tazama bidhaa zinazouzwa zaidi",
          statLabels: ["Wateja", "Wakulima", "Miji"],
          floating: "Imekadiriwa sana wiki hii",
        }
      : {
          eyebrow: "Curated essentials for modern grocery shopping",
          trust: ["Farm-direct quality", "Fast delivery slots", "Sharp everyday pricing"],
          secondaryCta: "Explore bestsellers",
          statLabels: ["Customers", "Farmers", "Cities"],
          floating: "Top rated this week",
        };

  const heroStats = [
    { value: "500k+", label: heroUi.statLabels[0] },
    { value: "2k+", label: heroUi.statLabels[1] },
    { value: "50+", label: heroUi.statLabels[2] },
  ];
  
  const slides = [
    {
      title: t.hero[0].title,
      desc: t.hero[0].desc,
      img: "assets/fruits.png",
      alt: "Fresh fruits pile",
    },
    {
      title: t.hero[1].title,
      desc: t.hero[1].desc,
      img: "assets/fresh&clean.png",
      alt: "Organic vegetables arrangement",
    },
    {
      title: t.hero[2].title,
      desc: t.hero[2].desc,
      img: "assets/tropical-fruits.png",
      alt: "Tropical fruits pile",
    },
    {
      title: t.hero[3].title,
      desc: t.hero[3].desc,
      img: "assets/dairy-needs.png",
      alt: "Eggs",
    },
  ];

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const autoSlideRef = useRef(null);

  useEffect(() => {
    setCurrent(0);
    setIsPaused(false);
  }, [language]);

  useEffect(() => {
    if (isPaused) return undefined;

    autoSlideRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(autoSlideRef.current);
  }, [AUTO_SLIDE_MS, isPaused, slides.length]);

  const goToSlide = (index) => {
    setCurrent(index);
  };

  return (
    <div
      className="slider"
      style={{ "--active-slide": current }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="slider-track"
      >
        {slides.map((slide, i) => (
          <div key={i} className={`slide${i === current ? " active" : ""}`}>
            <div className="content">
              <div className="hero-top-row">
                <div className="hero-eyebrow">
                  <span className="hero-eyebrow-dot"></span>
                  {heroUi.eyebrow}
                </div>
                <div className="hero-copy-block">
                  <h1>
                    {slide.title.split("\n").map((line, j) => (
                      <span key={j}>{line}{j === 0 && <br />}</span>
                    ))}
                  </h1>
                  <p>{slide.desc}</p>
                </div>
                <div className="image-container">
                  <div className="hero-media-card">
                    <div className="hero-floating-chip">
                      <i className="fas fa-crown"></i>
                      {heroUi.floating}
                    </div>
                    <img src={slide.img} alt={slide.alt} />
                  </div>
                </div>
              </div>
              <div className="hero-trust-row">
                {heroUi.trust.map((item) => (
                  <span key={item} className="hero-trust-pill">{item}</span>
                ))}
              </div>
              <div className="hero-actions">
                <form className="subscribe" onSubmit={(e) => e.preventDefault()}>
                  <input type="email" placeholder={t.home.emailPlaceholder} required />
                  <button type="submit">{t.home.subscribe}</button>
                </form>
                <a href="#pGrid" className="hero-secondary-btn">{heroUi.secondaryCta}</a>
              </div>
              <div className="hero-stats">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="hero-stat-card">
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="dots">
        {slides.map((_, i) => (
          <div
            key={i}
            className={`dot${i === current ? " active" : ""}`}
            onClick={() => goToSlide(i)}
          ></div>
        ))}
      </div>
    </div>
  );
}
