import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import SearchBox from "./SearchBox";
import { useT } from "../i18n/translations";
import { detectCurrentLocation, loadSavedLocation } from "../utils/locationService";

export default function Header({
  onAccountClick, isLoggedIn, user,
  onCategorySelect, onLogoClick,
  onBack, currentPage = "home",
  cartCount = 0, wishlistCount = 0,
  onCartClick, onWishlistClick,
  onOpenProduct,
  language = "en",
  onLanguageChange,
  theme = "light",
  onThemeToggle,
  notifications = [],
  markAllRead
}) {
  const t = useT(language);
  const isDark = theme === "dark";
  const isHomePage = currentPage === "home";
  const locationUi = language === "ke"
    ? {
        detect: "Tambua eneo",
        detecting: "Inatafuta...",
        unavailable: "Eneo",
        autoError: "Ruhusu ruhusa ya eneo",
      }
    : {
        detect: "Detect location",
        detecting: "Detecting...",
        unavailable: "Location",
        autoError: "Enable location access",
      };
  const themeUi = language === "ke"
    ? {
        label: isDark ? "Mwanga" : "Giza",
        action: isDark ? "Badili kwenda mwanga" : "Badili kwenda giza",
      }
    : {
        label: isDark ? "Light mode" : "Dark mode",
        action: isDark ? "Switch to light mode" : "Switch to dark mode",
      };

  const categories = [
    { value: "rice", icon: "fa-seedling", label: t.categories.rice },
    { value: "oil", icon: "fa-tint", label: t.categories.oil },
    { value: "wheat-flour", icon: "fa-bread-slice", label: t.categories.wheatflour },
    { value: "salt", icon: "fa-mortar-pestle", label: t.categories.salt },
    { value: "sugar", icon: "fa-cube", label: t.categories.sugar },
    { value: "chilli-powder", icon: "fa-pepper-hot", label: t.categories.chillipowder },
    { value: "turmeric-powder", icon: "fa-leaf", label: t.categories.turmericpowder },
    { value: "pulses", icon: "fa-circle", label: t.categories.pulses },
    { value: "masala", icon: "fa-mortar-pestle", label: t.categories.masala },
    { value: "fruits", icon: "fa-apple-alt", label: t.categories.freshFruits },
    { value: "vegetables", icon: "fa-carrot", label: t.categories.vegetables },
    { value: "dairyProducts", icon: "fa-cheese", label: t.categories.dairyProducts },
    { value: "feminineHygiene", icon: "fa-female", label: t.categories.feminineHygiene },
    { value: "homeNeeds", icon: "fa-broom", label: t.categories.homeNeeds },
    { value: "babyCare", icon: "fa-baby", label: t.categories.babyCare },
    { value: "instantFood", icon: "fa-bolt", label: t.categories.instantFood },
    { value: "milkPowders", icon: "fa-glass-whiskey", label: t.categories.milkPowders },
    { value: "chipsAndNamkeens", icon: "fa-cookie-bite", label: t.categories.chipsNamkeens },
    { value: "oralCare", icon: "fa-tooth", label: t.categories.oralCare },
    { value: "biscuitsAndCookies", icon: "fa-cookie", label: t.categories.biscuitsCookies },
    { value: "coolDrinks", icon: "fa-glass-cheers", label: t.categories.coolDrinks },
    { value: "bodyCare", icon: "fa-spa", label: t.categories.bodyCare },
    { value: "meat", icon: "fa-drumstick-bite", label: t.categories.meat },
  ];
  const categoryByValue = Object.fromEntries(categories.map((category) => [category.value, category]));
  const mobileCategoryGroups = [
    {
      key: "fresh",
      title: language === "ke" ? "Bidhaa safi" : "Fresh market",
      subtitle: language === "ke" ? "Matunda, mboga na maziwa" : "Fruits, vegetables and dairy",
      values: ["fruits", "vegetables", "dairyProducts", "meat"],
    },
    {
      key: "essentials",
      title: language === "ke" ? "Mahitaji ya kila siku" : "Daily essentials",
      subtitle: language === "ke" ? "Mchele, mafuta na viungo" : "Rice, oil, flour and spices",
      values: ["rice", "oil", "wheat-flour", "salt", "sugar", "chilli-powder", "turmeric-powder", "pulses", "masala"],
    },
    {
      key: "snacks",
      title: language === "ke" ? "Vitafunio na vinywaji" : "Snacks and drinks",
      subtitle: language === "ke" ? "Chakula cha haraka na vinywaji" : "Quick bites, biscuits and beverages",
      values: ["instantFood", "chipsAndNamkeens", "biscuitsAndCookies", "coolDrinks", "milkPowders"],
    },
    {
      key: "care",
      title: language === "ke" ? "Huduma ya nyumba" : "Home and care",
      subtitle: language === "ke" ? "Nyumbani, mwili na familia" : "Home, body, baby and family care",
      values: ["homeNeeds", "bodyCare", "oralCare", "feminineHygiene", "babyCare"],
    },
  ];

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [brandTap, setBrandTap] = useState(false);
  const [locationState, setLocationState] = useState(() => loadSavedLocation());
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [mobileLanguageOpen, setMobileLanguageOpen] = useState(false);
  const [expandedDrawerGroup, setExpandedDrawerGroup] = useState("fresh");
  const browseRef = useRef(null);
  const notesRef = useRef(null);
  const mobileLanguageRef = useRef(null);
  const brandTimerRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const scrollAnchorRef = useRef(0);
  const scrollFrameRef = useRef(0);
  const chromeHiddenRef = useRef(false);

  useEffect(() => {
    const setChromeVisibility = (nextHidden) => {
      chromeHiddenRef.current = nextHidden;
      setChromeHidden((prev) => (prev === nextHidden ? prev : nextHidden));
    };

    const handleScroll = () => {
      if (scrollFrameRef.current) return;
      scrollFrameRef.current = window.requestAnimationFrame(() => {
        const nextY = window.scrollY || 0;
        const isMobileViewport = window.innerWidth <= 768;

        setScrolled(nextY > 10);

        if (isMobileViewport && isHomePage) {
          // Keep the home header/search chrome stable on mobile to avoid the
          // first-scroll fade/slide glitch caused by collapsing the top bar.
          setChromeVisibility(false);
          scrollAnchorRef.current = nextY;
        } else if (!isMobileViewport || !isHomePage) {
          setChromeVisibility(false);
          scrollAnchorRef.current = nextY;
        }

        lastScrollYRef.current = nextY;
        scrollFrameRef.current = 0;
      });
    };

    lastScrollYRef.current = window.scrollY || 0;
    scrollAnchorRef.current = lastScrollYRef.current;
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollFrameRef.current) {
        window.cancelAnimationFrame(scrollFrameRef.current);
      }
    };
  }, [drawerOpen, dropdownOpen, notesOpen, isHomePage]);

  useEffect(() => {
    if (drawerOpen || dropdownOpen || notesOpen) {
      chromeHiddenRef.current = false;
      scrollAnchorRef.current = window.scrollY || 0;
      setChromeHidden(false);
    }
  }, [drawerOpen, dropdownOpen, notesOpen]);

  useEffect(() => {
    if (typeof window === "undefined" || !navigator.permissions?.query) return;

    let cancelled = false;
    navigator.permissions
      .query({ name: "geolocation" })
      .then((status) => {
        if (!cancelled && status.state === "granted" && !locationState) {
          handleDetectLocation(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => {
    if (brandTimerRef.current) clearTimeout(brandTimerRef.current);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (browseRef.current && !browseRef.current.contains(e.target)) setDropdownOpen(false);
      if (notesRef.current && !notesRef.current.contains(e.target)) setNotesOpen(false);
      if (mobileLanguageRef.current && !mobileLanguageRef.current.contains(e.target)) setMobileLanguageOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    document.body.classList.toggle("prime-drawer-open", drawerOpen);
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("prime-drawer-open");
    };
  }, [drawerOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeAllPanels = () => {
    setDropdownOpen(false);
    setDrawerOpen(false);
    setNotesOpen(false);
    setMobileLanguageOpen(false);
  };

  const handleDetectLocation = async (silent = false) => {
    setLocationLoading(true);
    if (!silent) setLocationError("");
    try {
      const location = await detectCurrentLocation();
      setLocationState(location);
      setLocationError("");
    } catch (error) {
      if (!silent) setLocationError(error.message || locationUi.autoError);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleBrandClick = (e) => {
    e.preventDefault();
    if (brandTimerRef.current) clearTimeout(brandTimerRef.current);
    setBrandTap(true);
    brandTimerRef.current = setTimeout(() => setBrandTap(false), 420);
    closeAllPanels();
    onLogoClick?.();
  };

  const handleCategoryClick = (e, value) => {
    e.preventDefault();
    closeAllPanels();
    if (onCategorySelect) onCategorySelect(value);
  };

  const handleNavigate = (callback) => (e) => {
    e.preventDefault();
    closeAllPanels();
    callback?.();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const locationLabel = locationLoading
    ? locationUi.detecting
    : locationState?.label || locationUi.detect;
  const languageOptions = [
    { value: "en", label: "English" },
    { value: "ke", label: "Swahili" },
  ];

  const Badge = ({ count, color = "#e53e3e" }) => {
    if (!count || count <= 0) return null;
    return (
      <span className="badge" style={{ background: color, color: "#fff" }}>
        {count > 99 ? "99+" : count}
      </span>
    );
  };

  const AccountButton = ({ compact = false }) => (
    <a
      href="#"
      className={`nav-icon-btn${compact ? " compact" : ""}`}
      onClick={handleNavigate(onAccountClick)}
      title={isLoggedIn ? (user?.name || "My Account") : "Sign In"}
    >
      {isLoggedIn ? (
        <span className="icon-wrap nav-user-icon">
          <i className="fas fa-circle-user" style={{ fontSize: "24px", color: "#1d5ba0", lineHeight: 1 }}></i>
          <span className="nav-user-online" />
        </span>
      ) : (
        <span className="icon-wrap"><i className="fas fa-user"></i></span>
      )}
      <span className="label" style={isLoggedIn ? { color: "#1d5ba0", fontWeight: 700 } : {}}>
        {isLoggedIn ? t.header.account : t.header.login}
      </span>
    </a>
  );

  const CategoryLinks = () => (
    <>
      {categories.map((cat) => (
        <a key={cat.value} href="#" onClick={(e) => handleCategoryClick(e, cat.value)}>
          <i className={`fas ${cat.icon}`}></i> {cat.label}
        </a>
      ))}
    </>
  );

  const drawerLayer = typeof document !== "undefined"
    ? createPortal(
        <>
          <div
            className={`mobile-drawer-backdrop${drawerOpen ? " open" : ""}`}
            onClick={() => setDrawerOpen(false)}
          />

          <div className={`mobile-drawer${drawerOpen ? " open" : ""}`}>
            <div className="mobile-drawer-header">
              <div className="mobile-drawer-topline">
                <div className="mobile-drawer-topcopy">
                  <span className="mobile-drawer-kicker">{language === "ke" ? "Menyu ya duka" : "Shop menu"}</span>
                  <h3>{language === "ke" ? "Pata unachohitaji haraka" : "Find what you need faster"}</h3>
                </div>
              </div>
              <button type="button" className="mobile-drawer-close" onClick={() => setDrawerOpen(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="mobile-search">
              <div className="mobile-section-head">
                <span>Quick search</span>
                <small>Find products instantly</small>
              </div>
              <SearchBox
                onCategorySelect={(cat) => {
                  setDrawerOpen(false);
                  onCategorySelect?.(cat);
                }}
                onOpenProduct={(prod) => {
                  setDrawerOpen(false);
                  onOpenProduct?.(prod);
                }}
                mobile
                language={language}
              />
            </div>

            <div className="mobile-drawer-section">
              <div className="mobile-section-head">
                <span>Quick access</span>
                <small>Shortcuts for the most-used actions</small>
              </div>
              <div className="mobile-quick-actions mobile-quick-actions-grid">
                <button type="button" className="mobile-quick-chip" onClick={() => { setDrawerOpen(false); onLogoClick?.(); }}>
                  <i className="fas fa-house"></i>
                  <span>Home</span>
                </button>
                <button type="button" className="mobile-quick-chip" onClick={() => { setDrawerOpen(false); onCartClick?.(); }}>
                  <i className="fas fa-basket-shopping"></i>
                  <span>{cartCount} items in cart</span>
                </button>
                <button type="button" className="mobile-quick-chip" onClick={() => { setDrawerOpen(false); onWishlistClick?.(); }}>
                  <i className="fas fa-heart"></i>
                  <span>{wishlistCount} saved</span>
                </button>
                <button type="button" className="mobile-quick-chip" onClick={() => { setDrawerOpen(false); setNotesOpen(true); }}>
                  <i className="far fa-bell"></i>
                  <span>{unreadCount > 0 ? `${unreadCount} new alerts` : "No new alerts"}</span>
                </button>
              </div>
            </div>

            <div className="mobile-drawer-section">
              <div className="mobile-section-head">
                <span>Preferences</span>
                <small>Control location, language and account</small>
              </div>
              <div className="mobile-utility-stack">
                <button
                  type="button"
                  className="mobile-quick-chip"
                  onClick={() => handleDetectLocation(false)}
                  title={locationState?.fullAddress || locationUi.detect}
                >
                  <i className={`fas ${locationLoading ? "fa-spinner fa-spin" : "fa-location-crosshairs"}`}></i>
                  <span>{locationLabel}</span>
                </button>
                <div className="mobile-setting-card">
                  <div className="mobile-setting-head">
                    <i className="fas fa-globe"></i>
                    <span>{t.topbar?.language || "Language"}</span>
                  </div>
                  <div className="mobile-choice-row">
                    {languageOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`mobile-choice-btn${language === option.value ? " active" : ""}`}
                        onClick={() => onLanguageChange?.(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mobile-theme-setting">
                  <div className="mobile-theme-copy">
                    <strong>Appearance</strong>
                    <span>{isDark ? "Dark mode enabled" : "Light mode enabled"}</span>
                  </div>
                  <button
                    type="button"
                    className="mobile-theme-toggle"
                    onClick={onThemeToggle}
                    title={themeUi.action}
                    aria-label={themeUi.action}
                  >
                    <i className={`fas ${isDark ? "fa-sun" : "fa-moon"}`}></i>
                  </button>
                </div>
                {locationError && <p className="mobile-utility-error">{locationError}</p>}
              </div>
              <div className="mobile-nav-icons">
                <a href="#" className="nav-icon-btn compact" onClick={handleNavigate(onWishlistClick)}>
                  <span className="icon-wrap"><i className="fas fa-heart"></i><Badge count={wishlistCount} /></span>
                  <span className="label">{t.header.wishlist}</span>
                </a>
                <a href="#" className="nav-icon-btn compact" onClick={handleNavigate(onCartClick)}>
                  <span className="icon-wrap"><i className="fas fa-basket-shopping"></i><Badge count={cartCount} /></span>
                  <span className="label">{t.header.cart}</span>
                </a>
                <AccountButton compact />
              </div>
            </div>

            <div className="mobile-drawer-section">
              <div className="mobile-section-head">
                <span>{t.header.browseCategories}</span>
                <small>{language === "ke" ? "Fungua sehemu unayotaka kuona" : "Open only the aisle you want to browse"}</small>
              </div>
              <div className="mobile-category-accordion">
                {mobileCategoryGroups.map((group) => (
                  <div key={group.key} className={`mobile-category-group${expandedDrawerGroup === group.key ? " open" : ""}`}>
                    <button
                      type="button"
                      className="mobile-category-trigger"
                      onClick={() => setExpandedDrawerGroup((prev) => (prev === group.key ? "" : group.key))}
                      aria-expanded={expandedDrawerGroup === group.key}
                    >
                      <span className="mobile-category-trigger-copy">
                        <strong>{group.title}</strong>
                        <small>{group.subtitle}</small>
                      </span>
                      <i className="fas fa-chevron-down"></i>
                    </button>
                    <div className="mobile-category-panel">
                      <div className="mobile-categories">
                        {group.values.map((value) => {
                          const category = categoryByValue[value];
                          if (!category) return null;
                          return (
                            <a key={category.value} href="#" onClick={(e) => handleCategoryClick(e, category.value)}>
                              <i className={`fas ${category.icon}`}></i> {category.label}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>,
        document.body
      )
    : null;

  return (
    <>
      <header id="navbar" className={`${scrolled ? "scrolled" : ""}${chromeHidden ? " chrome-hidden" : ""}${drawerOpen ? " drawer-open" : ""}`}>
        <div className="nav-inner">
        <div className="nav-left" style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <a href="#" className={`logo brand-link${brandTap ? " brand-link-active" : ""}`} onClick={handleBrandClick}>
            <div className="logo-icon">
              <img src="assets/logo watermark 3.png" alt="Prime Basket logo" />
            </div>
            <span className="logo-text">PRIME-BASKET</span>
          </a>
        </div>

        <div className="nav-center" style={{ gap: "30px", justifyContent: "center" }}>
          <div className="browse-wrapper" ref={browseRef}>
            <button
              className={`browse-btn${dropdownOpen ? " open" : ""}`}
              aria-expanded={dropdownOpen}
              onClick={(e) => {
                e.stopPropagation();
                setNotesOpen(false);
                setDropdownOpen((prev) => !prev);
              }}
            >
              <span className="bar-icon"><span></span><span></span><span></span></span>
              {t.header.browseAll}
              <i className="fa fa-chevron-down chevron"></i>
            </button>
            <nav className={`dropdown-menu${dropdownOpen ? " open" : ""}`} role="menu">
              <CategoryLinks />
            </nav>
          </div>
        </div>

        <div className="nav-right">
          <div className="nav-tools">
            <button
              type="button"
              className="nav-utility-chip"
              onClick={() => handleDetectLocation(false)}
              title={locationState?.fullAddress || locationUi.detect}
            >
              <i className={`fas ${locationLoading ? "fa-spinner fa-spin" : "fa-location-crosshairs"}`}></i>
              <span className="nav-utility-label">{locationLabel}</span>
            </button>
            <label className="nav-select-chip" title={t.topbar?.language || "Language"}>
              <i className="fas fa-globe"></i>
              <select value={language} onChange={(e) => onLanguageChange?.(e.target.value)}>
                <option value="en">English</option>
                <option value="ke">Swahili</option>
              </select>
            </label>
            <button
              type="button"
              className="nav-utility-chip nav-theme-toggle"
              onClick={onThemeToggle}
              title={themeUi.action}
              aria-label={themeUi.action}
            >
              <i className={`fas ${isDark ? "fa-sun" : "fa-moon"}`}></i>
            </button>
          </div>
          <div className="nav-icons">
            <div className="nav-action-item" ref={notesRef}>
              <a
                href="#"
                className="nav-icon-btn"
                aria-label={t.header.notifications}
                onClick={(e) => {
                  e.preventDefault();
                  setDropdownOpen(false);
                  setNotesOpen((prev) => !prev);
                }}
              >
                <span className="icon-wrap">
                  <i className="far fa-bell"></i>
                  <Badge count={unreadCount} color="#e53e3e" />
                </span>
                <span className="label">{t.header.notifications}</span>
              </a>

              {notesOpen && (
                <div className="notes-dropdown">
                  <div className="notes-head">
                    <div>
                      <h4>Notifications</h4>
                      <p>{unreadCount > 0 ? `${unreadCount} unread updates` : "Everything is up to date"}</p>
                    </div>
                    {notifications.length > 0 && (
                      <button type="button" className="notes-mark-read" onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="notes-list">
                    {notifications.length === 0 ? (
                      <div className="notes-empty">
                        <div className="notes-empty-icon">
                          <i className="fas fa-bell-slash"></i>
                        </div>
                        <p>No notifications yet</p>
                        <span>We will show order, delivery, and offer updates here.</span>
                      </div>
                    ) : (
                      notifications.map((note) => (
                        <div
                          key={note.id}
                          className={`note-item${note.read ? "" : " unread"}`}
                        >
                          <div
                            className={`note-icon note-${note.type || "info"}`}
                          >
                            <i
                              className={`fas ${
                                note.type === "success"
                                  ? "fa-check-circle"
                                  : note.type === "delivery"
                                    ? "fa-truck"
                                    : "fa-info-circle"
                              }`}
                            ></i>
                          </div>
                          <div className="note-copy">
                            <div className="note-title">{note.title}</div>
                            <div className="note-message">{note.message}</div>
                            <div className="note-time">{note.time}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <a href="#" className="nav-icon-btn" onClick={handleNavigate(onWishlistClick)}>
              <span className="icon-wrap"><i className="fas fa-heart"></i><Badge count={wishlistCount} /></span>
              <span className="label">{t.header.wishlist}</span>
            </a>

            <a href="#" className="nav-icon-btn" onClick={handleNavigate(onCartClick)}>
              <span className="icon-wrap"><i className="fas fa-basket-shopping"></i><Badge count={cartCount} /></span>
              <span className="label">{t.header.basket}</span>
            </a>

            <AccountButton />
          </div>
        </div>

        <div className="mobile-header-actions">
          <button
            type="button"
            className="mobile-header-icon-btn"
            onClick={() => handleDetectLocation(false)}
            title={locationState?.fullAddress || locationUi.detect}
            aria-label={locationUi.detect}
          >
            <i className={`fas ${locationLoading ? "fa-spinner fa-spin" : "fa-location-crosshairs"}`}></i>
          </button>
          <div className="mobile-language-picker" ref={mobileLanguageRef}>
            <button
              type="button"
              className="mobile-header-icon-btn"
              onClick={() => setMobileLanguageOpen((prev) => !prev)}
              title={t.topbar?.language || "Language"}
              aria-label={t.topbar?.language || "Language"}
              aria-expanded={mobileLanguageOpen}
            >
              <i className="fas fa-globe"></i>
            </button>
            {mobileLanguageOpen && (
              <div className="mobile-language-menu">
                <button
                  type="button"
                  className={`mobile-language-option${language === "en" ? " active" : ""}`}
                  onClick={() => {
                    onLanguageChange?.("en");
                    setMobileLanguageOpen(false);
                  }}
                >
                  English
                </button>
                <button
                  type="button"
                  className={`mobile-language-option${language === "ke" ? " active" : ""}`}
                  onClick={() => {
                    onLanguageChange?.("ke");
                    setMobileLanguageOpen(false);
                  }}
                >
                  Swahili
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            className="mobile-header-icon-btn"
            onClick={handleNavigate(onCartClick)}
            title={t.header.basket}
            aria-label={t.header.basket}
          >
            <i className="fas fa-basket-shopping"></i>
            <Badge count={cartCount} />
          </button>
        </div>

        <button
          className={`hamburger${drawerOpen ? " open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={drawerOpen}
          onClick={() => {
            setDropdownOpen(false);
            setNotesOpen(false);
            setDrawerOpen((prev) => !prev);
          }}
        >
          <span></span><span></span><span></span>
        </button>
      </div>

      <div className="nav-secondary">
        <div className="nav-search-row">
          <div className="nav-search-inner">
            <div className="nav-search-copy">

              <span className="nav-search-note">Search products or categories instantly</span>
            </div>
            <div className="search-wrapper header-search-shell search-row-shell">
              <SearchBox
                onCategorySelect={onCategorySelect}
                onOpenProduct={onOpenProduct}
                language={language}
              />
            </div>
          </div>
        </div>
      </div>

      {locationError && !drawerOpen && (
        <div className="nav-location-hint">{locationError}</div>
      )}
      </header>
      {drawerLayer}
    </>
  );
}
