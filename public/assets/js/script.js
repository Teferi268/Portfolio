const MON_MAIL = "mathieu.morinm@gmail.com";
const NOM_DU_SITE = "@mathieu-morin-dev";

// Theme
const initialiserTheme = () => {
  const themeButton = document.querySelector("#theme-btn");
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme) {
    document.body.classList.toggle("mode-sombre", savedTheme === "dark");
  }

  const updateThemeButton = () => {
    const isDarkMode = document.body.classList.contains("mode-sombre");
    themeButton.setAttribute("aria-label", isDarkMode ? "Activer le mode clair" : "Activer le mode sombre");
    themeButton.setAttribute("aria-pressed", String(isDarkMode));
  };

  updateThemeButton();
  themeButton.addEventListener("click", () => {
    const isDarkMode = document.body.classList.toggle("mode-sombre");
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    updateThemeButton();
  });
};

// Navigation et fil d'Ariane
const initialiserNavigation = () => {
  const path = document.querySelector(".chemin");
  const links = document.querySelectorAll(".lien-navigation");
  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  if (!sections.length) return;
  let sectionActive = null;

  const actualiserSection = () => {
    const repere = window.innerHeight * 0.45;
    const active = sections.find((section) => section.getBoundingClientRect().bottom > repere);
    if (!active || active === sectionActive) return;
    sectionActive = active;
    path.textContent = `${NOM_DU_SITE}/${active.id}`;
    links.forEach((link) => {
      link.classList.toggle("actif", link.hash === `#${active.id}`);
    });
  };

  actualiserSection();
  window.addEventListener("scroll", actualiserSection, { passive: true });
  window.addEventListener("resize", actualiserSection);
};

// Apparition progressive des blocs
const initialiserApparitions = () => {
  const blocs = document.querySelectorAll(".apparition");

  if (!("IntersectionObserver" in window)) {
    blocs.forEach((bloc) => bloc.classList.add("apparue"));
    return;
  }

  const apparition = new IntersectionObserver(
    (entries, observer) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("apparue");
        observer.unobserve(entry.target);
      }
    }),
    { rootMargin: "0px 0px -10% 0px", threshold: 0 }
  );
  blocs.forEach((bloc) => apparition.observe(bloc));
};

// Menu mobile et header au defilement
const initialiserHeader = () => {
  const header = document.querySelector("header");
  const burger = document.querySelector("#burger");
  const links = document.querySelectorAll(".lien-navigation");

  const fermerMenu = () => {
    header.classList.remove("menu-ouvert");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
  };

  burger.addEventListener("click", () => {
    const ouvert = header.classList.toggle("menu-ouvert");
    burger.setAttribute("aria-expanded", String(ouvert));
    burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });
  links.forEach((link) => link.addEventListener("click", fermerMenu));
  document.addEventListener("keydown", (event) => event.key === "Escape" && fermerMenu());

  const majHeader = () => header.classList.toggle("defilement", window.scrollY > 20);
  majHeader();
  window.addEventListener("scroll", majHeader, { passive: true });
};

// Le composant details reste utilisable au clavier et sans JavaScript.
const initialiserChoixCV = () => {
  const choix = document.querySelector(".choix-cv");
  if (!choix) return;

  const fermer = () => {
    choix.open = false;
    choix.querySelector("summary").focus({ preventScroll: true });
  };
  const fermerSiExterieur = (event) => {
    if (choix.open && !choix.contains(event.target)) choix.open = false;
  };
  choix.addEventListener("toggle", () => {
    if (choix.open) choix.querySelector(".liste-cv").scrollIntoView({ block: "nearest", behavior: "instant" });
  });
  document.addEventListener("click", fermerSiExterieur);
  document.addEventListener("focusin", fermerSiExterieur);
  choix.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && choix.open) fermer();
  });
  choix.querySelectorAll("a").forEach((lien) => lien.addEventListener("click", fermer));
};

// Filtres des projets
const initialiserFiltres = () => {
  const filtres = document.querySelectorAll(".filtre");
  const projets = document.querySelectorAll(".projet");
  const vide = document.querySelector("#empty");
  const actualiserProjets = (categorie) => {
    let visibles = 0;

    filtres.forEach((filtre) => {
      const actif = filtre.dataset.filter === categorie;
      filtre.classList.toggle("actif", actif);
      filtre.setAttribute("aria-pressed", String(actif));
    });

    projets.forEach((projet) => {
      const garde = categorie === "tous" || projet.dataset.cat.split(/\s+/).includes(categorie);
      projet.classList.toggle("masque", !garde);
      if (garde) visibles += 1;
    });

    if (vide) vide.hidden = visibles > 0;
  };

  filtres.forEach((filtre) => {
    filtre.addEventListener("click", () => actualiserProjets(filtre.dataset.filter));
  });

  actualiserProjets("tous");
};

const initialiserDetailsProjets = () => {
  document.querySelectorAll(".projet").forEach((projet) => {
    const bouton = projet.querySelector("[data-details-toggle]");
    if (!bouton) return;

    const sections = projet.querySelectorAll(
      ".hungry-shot-section, .hungry-shot-grid, .hungry-shot-links"
    );
    sections.forEach((section) => {
      section.hidden = true;
    });

    bouton.addEventListener("click", () => {
      const ouvert = bouton.getAttribute("aria-expanded") === "true";
      bouton.setAttribute("aria-expanded", String(!ouvert));
      projet.classList.toggle("details-open", !ouvert);
      bouton.innerHTML = ouvert
        ? '<i class="fa-solid fa-arrow-down" aria-hidden="true"></i> En apprendre plus'
        : '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i> Réduire les détails';
      sections.forEach((section) => {
        section.hidden = ouvert;
      });
    });
  });
};

const initialiserVisionneuseImages = () => {
  const visionneuse = document.querySelector(".visionneuse-image");
  if (!visionneuse) return;

  const grandeImage = visionneuse.querySelector("img");
  const legende = visionneuse.querySelector("p");
  const boutonFermer = visionneuse.querySelector(".visionneuse-fermer");
  const lienOriginal = visionneuse.querySelector(".visionneuse-original");
  let positionDefilement = 0;
  let lienActif = null;

  const fermerVisionneuse = () => {
    visionneuse.hidden = true;
    lienActif?.focus({ preventScroll: true });
    window.scrollTo(0, positionDefilement);
    document.documentElement.classList.remove("visionneuse-ouverte");
  };

  document.querySelectorAll(".detail-projet-image-link[data-agrandir]").forEach((lien) => {
    lien.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      positionDefilement = window.scrollY;
      lienActif = lien;
      const image = lien.querySelector("img");
      grandeImage.src = lien.href;
      grandeImage.alt = image.alt;
      if (lienOriginal) lienOriginal.href = lien.href;
      legende.textContent = lien.closest("figure").querySelector("figcaption").textContent;
      document.documentElement.classList.add("visionneuse-ouverte");
      visionneuse.hidden = false;
      boutonFermer.focus({ preventScroll: true });
      window.scrollTo(0, positionDefilement);
    });
  });

  boutonFermer.addEventListener("click", fermerVisionneuse);
  visionneuse.addEventListener("click", (event) => {
    if (event.target === visionneuse) fermerVisionneuse();
  });
  document.addEventListener("keydown", (event) => {
    if (visionneuse.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      fermerVisionneuse();
    } else if (event.key === "Tab") {
      event.preventDefault();
      const cible = lienOriginal && document.activeElement === boutonFermer ? lienOriginal : boutonFermer;
      cible.focus({ preventScroll: true });
    }
  });
};

// Copie de l'adresse e-mail
const initialiserContact = () => {
  const copyButton = document.querySelector("#copy-btn");
  if (!copyButton) return;

  const copyIcon = copyButton.querySelector("i");

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(MON_MAIL);
      copyIcon.className = "fa-solid fa-check";
      copyButton.setAttribute("aria-label", "Adresse copiee");
      setTimeout(() => {
        copyIcon.className = "fa-regular fa-copy";
        copyButton.setAttribute("aria-label", "Copier l'adresse e-mail");
      }, 1600);
    } catch {
      copyButton.setAttribute("aria-label", "Copie impossible, selectionnez l'adresse");
    }
  });
};

initialiserTheme();
initialiserNavigation();
initialiserApparitions();
initialiserHeader();
initialiserChoixCV();
initialiserFiltres();
initialiserDetailsProjets();
initialiserVisionneuseImages();
initialiserContact();
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
