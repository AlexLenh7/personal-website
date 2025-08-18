const tabs = document.querySelector(".tab");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    // remove all active classes
    tabs.forEach((t) => t.classList.remove("active"));

    // add active to the clicked class
    tab.classList.add("active");

    content.innerHTML = `${tab.textContent}`;
  });
});
