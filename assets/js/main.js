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
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
});
