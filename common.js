
// Slider background
function initSlider() {
  let items = document.querySelectorAll(".slider .list .item");
  let countItem = items.length;
  let itemActive = 0;

  function showSlider() {
    itemActive = (itemActive + 1) % countItem;
    let itemActiveOld = document.querySelector(".slider .list .item.active");
    itemActiveOld.classList.remove("active");

    items[itemActive].classList.add("active");
  }

  // Use a configurable interval (in ms). Pages can override by setting
  // window.sliderIntervalMs before this script runs. Default to 8000ms.
  const intervalMs = (typeof window !== 'undefined' && window.sliderIntervalMs) ? window.sliderIntervalMs : 8000;

  // Guard: if there are no items, do nothing
  if (!countItem || countItem <= 1) return;

  setInterval(showSlider, intervalMs);
}

// Initialize slider on DOMContentLoaded if a slider exists on the page
document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelector('.slider')) {
    try {
      initSlider();
    } catch (e) {
      console.error('Failed to initialize slider:', e);
    }
  }
});
