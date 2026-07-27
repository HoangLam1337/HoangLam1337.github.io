const filterButtons = [...document.querySelectorAll(".filters button")];
const searchInput = document.querySelector(".search-box input");
const resultCount = document.querySelector(".result-count");
const cards = [...document.querySelectorAll(".writeup-card")];
const eventIds = ["all", "ine", "lyknctf", "v1t"];

let activeEvent = "all";

function applyFilters() {
  const query = (searchInput?.value || "").trim().toLocaleLowerCase("vi");
  let visible = 0;

  cards.forEach((card) => {
    const articleLink = card.querySelector(".card-footer a");
    const href = articleLink?.getAttribute("href") || "";
    const matchesEvent =
      activeEvent === "all" || href.includes(`writeups/${activeEvent}/`);
    const matchesQuery =
      query.length === 0 ||
      card.textContent.toLocaleLowerCase("vi").includes(query);
    const shouldShow = matchesEvent && matchesQuery;

    card.hidden = !shouldShow;
    if (shouldShow) visible += 1;
  });

  if (resultCount) {
    resultCount.textContent = `Hiển thị ${visible} / ${cards.length} bài`;
  }
}

filterButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    activeEvent = eventIds[index] || "all";
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});

searchInput?.addEventListener("input", applyFilters);
