const tabs = document.querySelectorAll(".tab");
const contents = document.querySelectorAll(".tab_content");

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    // Remove all active classes
    tabs.forEach((t) => t.classList.remove("active"));
    contents.forEach((c) => c.classList.remove("active"));

    // Add active to clicked tab + corresponding content
    tab.classList.add("active");
    contents[index].classList.add("active");
  });
});
