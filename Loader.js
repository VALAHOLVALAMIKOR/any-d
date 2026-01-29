window.addEventListener("load", () => {
  console.log("OLDAL KÉSZ ✅");
  const loader = document.getElementById("preloader");
  setTimeout(() => {
    loader.classList.add("hide");
  }, 500);
});

setTimeout(() => {
  const loader = document.getElementById("preloader");
  if (loader && !loader.classList.contains("hide")) {
    console.log("Biztonsági timeout lefutott ⏳");
    loader.classList.add("hide");
  }
}, 4000);