// Navigation between application views
const views = document.querySelectorAll(".view");
const navLinks = document.querySelectorAll("nav a");

/**
 * Show one view and hide the others.
 * @param {string} viewId
 */
export function showView(viewId) {
  views.forEach((view) => {
    view.hidden = view.id !== viewId;
  });
}

/**
 * Attach click listeners to the main navigation links.
 */
export function initNavigation() {
  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showView(link.getAttribute("href").substring(1));
    });
  });
} 