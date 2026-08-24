document.addEventListener("DOMContentLoaded", () => {
  const blobAnimate = document.getElementById("visBlobAnimate");
  if (
    blobAnimate &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    blobAnimate.endElement();
  }

  const header = document.querySelector(".header");
  if (!header) return;

  const navMenus = header.querySelectorAll(".header__nav__menu");
  const navLinks = header.querySelectorAll(".header__nav__menu a");
  const navSections = Array.from(navLinks)
    .map((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return null;

      const target = document.querySelector(href);
      if (!target) return null;

      return {
        menu: link.closest(".header__nav__menu"),
        target,
        href,
      };
    })
    .filter(Boolean);

  const setActiveMenu = (menu) => {
    navMenus.forEach((item) => item.classList.remove("active"));
    if (menu) menu.classList.add("active");
  };

  const updateActiveByScroll = () => {
    if (!navSections.length) return;

    const marker = window.scrollY + header.offsetHeight + 1;
    let current = navSections[0];

    navSections.forEach((section) => {
      if (section.target.offsetTop <= marker) {
        current = section;
      }
    });

    const isBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    if (isBottom) {
      current = navSections[navSections.length - 1];
    }

    setActiveMenu(current.menu);
  };

  let lastScrollY = window.scrollY;

  const onScroll = () => {
    const currentScrollY = window.scrollY;
    const isScrollingDown = currentScrollY > lastScrollY;

    if (currentScrollY <= 0) {
      header.classList.remove("scroll");
    } else if (isScrollingDown) {
      header.classList.add("scroll");
    }

    lastScrollY = currentScrollY;
    updateActiveByScroll();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      const top =
        href === "#profile"
          ? 0
          : target.getBoundingClientRect().top +
            window.scrollY -
            header.offsetHeight;

      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const popups = document.querySelectorAll(".popup");
  if (!popups.length) return;

  const openPopup = (id) => {
    const popup = document.getElementById(id);
    if (!popup) return;

    popups.forEach((el) => el.classList.remove("is-open"));
    popup.classList.add("is-open");
    document.body.classList.add("popup-open");
  };

  const closePopup = (popup) => {
    if (!popup) return;

    popup.classList.remove("is-open");

    const hasOpenPopup = Array.from(popups).some((el) =>
      el.classList.contains("is-open")
    );
    if (!hasOpenPopup) {
      document.body.classList.remove("popup-open");
    }

    if (popup.id === "popPrj01" && typeof window.gameReset === "function") {
      window.gameReset();
    }
  };

  document.querySelectorAll("[data-popup]").forEach((trigger) => {
    const popupId = trigger.getAttribute("data-popup");

    trigger.addEventListener("click", () => {
      openPopup(popupId);
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPopup(popupId);
      }
    });
  });

  popups.forEach((popup) => {
    popup.querySelectorAll("[data-popup-close]").forEach((closeEl) => {
      closeEl.addEventListener("click", () => {
        closePopup(popup);
      });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const openPopupEl = document.querySelector(".popup.is-open");
    if (openPopupEl) closePopup(openPopupEl);
  });

  window.openPopup = openPopup;
  window.openPopPrj01 = () => openPopup("popPrj01");
  window.openPopPrj02 = () => openPopup("popPrj02");
});
