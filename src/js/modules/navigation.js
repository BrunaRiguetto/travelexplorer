// Select all application views
const views = document.querySelectorAll(".view");

// Select navigation links
const navLinks = document.querySelectorAll("nav a");

// Function to display the selected view
export function showView(viewId) {
  // Hide all views
  views.forEach((view) => {
    view.hidden = true;
  });

  // Display the selected view
  const selectedView = document.getElementById(viewId);

  if (selectedView) {
    selectedView.hidden = false;
  }
}

// Handle navigation clicks
navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    const viewId = link.getAttribute("href").substring(1);

    showView(viewId);
  });
});

// Back to Search button
const backToSearchButton = document.querySelector("#back-to-search");

if (backToSearchButton) {
  backToSearchButton.addEventListener("click", () => {
    showView("search-view");
  });
}