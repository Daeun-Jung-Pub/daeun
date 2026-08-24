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

document.addEventListener("DOMContentLoaded", () => {
  const contact = document.querySelector(".main__contact");
  const desc = document.querySelector(".main__contact__desc");
  if (!contact || !desc) return;

  const text = desc.textContent.trim();
  if (!text) return;

  const chars = Array.from(text);
  let typed = false;

  desc.setAttribute("aria-label", text);
  desc.style.minHeight = `${desc.offsetHeight}px`;
  desc.textContent = "";

  const showFullText = () => {
    desc.textContent = text;
  };

  const typeText = () => {
    if (typed) return;
    typed = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showFullText();
      return;
    }

    let index = 0;
    const typeNext = () => {
      desc.textContent += chars[index];
      index += 1;
      if (index < chars.length) {
        window.setTimeout(typeNext, 70);
      }
    };

    typeNext();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          typeText();
          observer.disconnect();
        }
      });
    },
    { threshold: 0.5 }
  );

  observer.observe(contact);
});

document.addEventListener("DOMContentLoaded", () => {
  const mailBtn = document.querySelector(".main__contact__mail");
  if (!mailBtn) return;

  const email = mailBtn.textContent.trim();
  let copiedTimer = null;

  mailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }

    mailBtn.classList.add("is-copied");
    mailBtn.textContent = "복사 완료 !";

    window.clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => {
      mailBtn.classList.remove("is-copied");
      mailBtn.textContent = email;
    }, 500);
  });
});
