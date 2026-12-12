// Pull-cord: light mode and dark mode
const cord = document.getElementById("lightCord");

function setTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;   // Bootstrap changes its colours
  cord.setAttribute("aria-pressed", theme === "dark");
  localStorage.setItem("theme", theme);               // remember it for next time
}

setTheme(localStorage.getItem("theme") || "light");

cord.addEventListener("click", function () {
  cord.classList.add("pulled");
  setTimeout(function () {
    cord.classList.remove("pulled");
    const isDark = document.documentElement.dataset.bsTheme === "dark";
    setTheme(isDark ? "light" : "dark");
  }, 200);
});


// Clock in the menu, in Irish time
function showClock() {
  const now = new Date();
  document.getElementById("clockTime").textContent =
    now.toLocaleTimeString("en-IE", { timeZone: "Europe/Dublin", hour: "2-digit", minute: "2-digit" });
  document.getElementById("clockDate").textContent =
    now.toLocaleDateString("en-IE", { timeZone: "Europe/Dublin", day: "numeric", month: "short", year: "numeric" });
}

showClock();
setInterval(showClock, 10000);


// Job title notepad: flip the top page to show the next title
// (off for people who prefer less motion)
const roles = ["Student", "Waitress"];
let roleNumber = 0;
const topPage = document.getElementById("typed");
const nextPage = document.getElementById("nextRole");

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(function () {
    roleNumber = (roleNumber + 1) % roles.length;   // % goes back to 0 at the end
    nextPage.textContent = roles[roleNumber];       // write the page underneath
    topPage.classList.add("flip");                  // CSS flips the top page up
    setTimeout(function () {
      topPage.textContent = roles[roleNumber];      // put the top page back
      topPage.classList.remove("flip");
    }, 700);
  }, 3000);
}



/* ==========================================================
   FEATURE 1: Projects built from a list (dynamic content)
   ========================================================== */

// Each project is one object. To add a project, copy a { ... } block.
const projects = [
  {
    title: "Fresh vs Rotten Apple Classifier",
    icon: "bi-cpu",
    year: 4,
    description: "Deep learning models that look at a photo of an apple and decide if it is fresh or rotten. My best CNN reached 81% test accuracy.",
    tech: ["Python", "TensorFlow", "Jupyter"],
    link: ""
  },
  {
    title: "Portfolio Website",
    icon: "bi-window-desktop",
    year: 4,
    description: "This website: a responsive online CV with searchable projects, bullet graphs and a checked contact form.",
    tech: ["HTML", "CSS", "JavaScript", "Bootstrap"],
    link: ""
  },
  {
    title: "Jaipore Orders",
    icon: "bi-telephone",
    year: 3,
    description: "Personal project, built in my own time. A phone-order system for a real Indian restaurant in Newbridge, replacing paper order pads. Staff take orders on the till PC or an Android tablet, returning customers are found automatically, totals and delivery charges are worked out, and tickets print in the kitchen.",
    tech: ["Python", "Flask", "SQLite", "JavaScript", "Android", "Oracle Cloud"],
    link: ""
  },
  {
    title: "Spice Garden",
    icon: "bi-cup-hot",
    year: 2,
    description: "A team website for a restaurant, built with two classmates. Customers order takeaway or dine-in, book tables, leave reviews and search the menu, and staff manage the menu and bookings. I made password resets secure and stopped double bookings, and we unit tested our code.",
    tech: ["Python", "Django", "MySQL", "Stripe", "HTML", "CSS", "JavaScript"],
    link: ""
  }
];

// Get the page elements we need
const projectList = document.getElementById("projectList");
const projectCount = document.getElementById("projectCount");
const projectSearch = document.getElementById("projectSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const doors = document.querySelectorAll(".door");

// Which year is chosen right now
let currentYear = "all";


// Choose a year: remember it, highlight its button, redraw the cards
function setYear(year) {
  currentYear = year;
  filterButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.year === year);
  });
  doors.forEach(function (door) {
    const isOpen = door.dataset.year === year;
    door.classList.toggle("open", isOpen);          // CSS swings the door
    door.setAttribute("aria-pressed", isOpen);
  });
  showProjects();
}


// Build the HTML for one project card (i is its place in the pile: 0, 1, 2...)
function makeCard(p, i) {
  const badges = p.tech.map(function (word) {
    return `<span class="badge rounded-pill tech-badge">${word}</span>`;
  }).join(" ");

  // Only show the button if the project has a link
  let button = "";
  if (p.link !== "") {
    button = `<a href="${p.link}" class="btn btn-outline-primary rounded-pill mt-4"
                target="_blank" rel="noopener">View code<span class="visually-hidden"> for ${p.title}</span></a>`;
  }

  // --i tells the CSS how far down to stick, so the cards stack up
  return `
    <div class="card project-card" style="--i: ${i}">
      <div class="row g-0 flex-grow-1">
        <div class="col-md-7 p-4 p-lg-5 align-self-center">
          <span class="badge year-badge door-${p.year}">Year ${p.year}</span>
          <h3 class="display-6 mt-3">${p.title}</h3>
          <p class="fs-5">${p.description}</p>
          <div>${badges}</div>
          ${button}
        </div>
        <div class="col-md-5 project-picture door-${p.year}">
          <span class="project-arch"><i class="bi ${p.icon}" aria-hidden="true"></i></span>
        </div>
      </div>
    </div>`;
}

// Show only the projects that match the year and the search text
function showProjects() {
  const searchText = projectSearch.value.trim().toLowerCase();

  const matches = projects.filter(function (p) {
    const yearMatches = currentYear === "all" || String(p.year) === currentYear;
    const allWords = (p.title + " " + p.description + " " + p.tech.join(" ")).toLowerCase();
    return yearMatches && allWords.includes(searchText);
  });

  projectList.innerHTML = "";

  if (matches.length === 0) {
    // Empty state: say why, and offer a way back
    projectList.innerHTML = `
      <div class="col-12 text-center py-4">
        <p>No projects match your search. Try another word or year.</p>
        <button type="button" id="showAllBtn" class="btn btn-primary">Show all projects</button>
      </div>`;
    document.getElementById("showAllBtn").addEventListener("click", function () {
      projectSearch.value = "";
      setYear("all");
      projectSearch.focus();
    });
  } else {
    let html = "";
    matches.forEach(function (p, i) {
      html += makeCard(p, i);
    });
    projectList.innerHTML = html;
  }

  projectCount.textContent = `Showing ${matches.length} of ${projects.length} projects`;
}


filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setYear(button.dataset.year);
  });
});

// Clicking a door opens it, then scrolls down to the cards
doors.forEach(function (door) {
  door.addEventListener("click", function () {
    setYear(door.dataset.year);
    setTimeout(function () {
      document.getElementById("projectTools").scrollIntoView();
    }, 700);       // wait so the visitor sees the door open
  });
});

projectSearch.addEventListener("input", showProjects);

setYear("all");   // show every card when the page loads


// Rolling year: 4 strips of the numbers 0-9. Moving a strip up shows another number.
const storyYear = document.getElementById("storyYear");
for (let n = 0; n < 4; n++) {
  storyYear.innerHTML += '<span class="digit"><span class="strip">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>';
}

function showYear(year) {            // year is text, like "2025"
  storyYear.querySelectorAll(".strip").forEach(function (strip, n) {
    strip.style.transform = "translateY(-" + year[n] + "em)";
  });
}

showYear("2026");

const yearObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      showYear(entry.target.dataset.year);
    }
  });
}, { rootMargin: "-35% 0px -60%" });   // watch a line a third of the way down

document.querySelectorAll(".timeline-item").forEach(function (item) {
  yearObserver.observe(item);
});


/* ==========================================================
   FEATURE 3: Bullet graphs fill in when scrolled to
   ========================================================== */

const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      const graph = entry.target;
      graph.querySelector(".bullet-bar").style.width = graph.dataset.value + "%";
      observer.unobserve(graph);   // only animate once
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll(".bullet-graph").forEach(function (graph) {
  graph.querySelector(".bullet-target").style.left = graph.dataset.target + "%";
  observer.observe(graph);
});

/* ==========================================================
   FEATURE 2: Contact form (validation, loading, success)
   ========================================================== */

const myEmail = document.getElementById("modalEmail").textContent;
const form = document.getElementById("contactForm");
const sendBtn = document.getElementById("sendBtn");
const spinner = sendBtn.querySelector(".spinner-border");
const btnText = sendBtn.querySelector(".btn-text");
const formStatus = document.getElementById("formStatus");

const fields = form.querySelectorAll(".form-control");


// Check one box: red if it is wrong, green if it is right
function checkField(field) {
  const isRight = field.checkValidity();
  field.classList.toggle("is-valid", isRight);
  field.classList.toggle("is-invalid", !isRight);   // Bootstrap shows the error message
  field.setAttribute("aria-invalid", !isRight);     // tells screen readers
}

fields.forEach(function (field) {
  // When the visitor leaves a box they typed in, check it
  field.addEventListener("blur", function () {
    if (field.value !== "") {
      checkField(field);
    }
  });

  // While they fix a red box, check again so the error goes away
  field.addEventListener("input", function () {
    if (field.classList.contains("is-invalid")) {
      checkField(field);
    }
  });
});


form.addEventListener("submit", function (event) {
  event.preventDefault();                  // stop the page reloading
  fields.forEach(checkField);              // check every box

  // Error state
  if (!form.checkValidity()) {
    formStatus.innerHTML = '<div class="alert alert-danger mt-3">Please fix the fields marked in red.</div>';
    form.querySelector(":invalid").focus();
    return;
  }

  // Loading state: button is off so it cannot be clicked twice
  formStatus.innerHTML = "";
  sendBtn.disabled = true;
  spinner.classList.remove("d-none");
  btnText.textContent = "Preparing...";

  setTimeout(function () {
    // Open the visitor's own email app with the message ready
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const message = document.getElementById("message").value;
    const subject = encodeURIComponent("Portfolio message from " + name);
    const body = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
    window.location.href = "mailto:" + myEmail + "?subject=" + subject + "&body=" + body;

    sendBtn.disabled = false;
    spinner.classList.add("d-none");
    btnText.textContent = "Send message";

    // Success state: say what happens next, and keep what they typed
    formStatus.innerHTML = `
      <div class="alert alert-success mt-3">
        <p>Your message is ready. Press Send in your email app and I will reply to you.</p>
        <p>Did nothing open? Your message is still above, so copy it and email ${myEmail}.</p>
        <button type="button" id="clearBtn" class="btn btn-sm btn-outline-light">Clear the form</button>
      </div>`;
    document.getElementById("clearBtn").addEventListener("click", clearForm);
  }, 800);
});

// Empty the form, only when the visitor asks
function clearForm() {
  form.reset();
  formStatus.innerHTML = "";
  fields.forEach(function (field) {
    field.classList.remove("is-valid", "is-invalid");
    field.removeAttribute("aria-invalid");
  });
  fields[0].focus();
}


// Copy my email
const copyBtn = document.getElementById("copyEmailBtn");
const copyText = copyBtn.querySelector(".copy-text");

copyBtn.addEventListener("click", function () {
  navigator.clipboard.writeText(myEmail).then(function () {
    copyText.textContent = "Copied!";
  }).catch(function () {
    copyText.textContent = "Could not copy";
  });
  setTimeout(function () {
    copyText.textContent = "Copy";
  }, 2000);
});


// Back-to-top button
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
  backToTop.classList.toggle("show", window.scrollY > 600);
});

backToTop.addEventListener("click", function () {
  window.scrollTo({ top: 0 });
});


// Footer year
document.getElementById("year").textContent = new Date().getFullYear();


// Close the mobile menu after a link is clicked
document.querySelectorAll("#mainNav .nav-link").forEach(function (link) {
  link.addEventListener("click", function () {
    const menu = bootstrap.Collapse.getInstance(document.getElementById("navMenu"));
    if (menu) {
      menu.hide();
    }
  });
});
