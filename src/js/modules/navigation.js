// Navigation between application views
const views = document.querySelectorAll(".view");
const navLinks = document.querySelectorAll("nav a");

// Views that can be restored after a page refresh.
// City Details needs a selected city, which a refresh clears.
const RESTORABLE_VIEWS = ["search-view", "planner-view", "details-view"];

/**
 * Show one view, hide the others, and remember it in the URL hash
 * so a page refresh returns to the same view.
 * @param {string} viewId
 */
export function showView(viewId) {
  views.forEach((view) => {
    view.hidden = view.id !== viewId;
  });

  window.history.replaceState(null, "", `#${viewId}`);
}

/**
 * Get the view to show when the page loads.
 * @returns {string} The view from the URL hash, or the search view
 */
export function getInitialView() {
  const viewId = window.location.hash.substring(1);
  return RESTORABLE_VIEWS.includes(viewId) ? viewId : "search-view";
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