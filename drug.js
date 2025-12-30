let drugData = {};

/* FETCH DRUG DATA */
fetch("drug.json")
  .then(res => {
    if (!res.ok) throw new Error("Failed to load drug.json");
    return res.json();
  })
  .then(data => {
    drugData = data;
    console.log("✅ Drug data loaded:", Object.keys(drugData).length, "drugs");
    populateDrugDropdown();
  })
  .catch(err => console.error("❌ Drug JSON error:", err));

/* DARK MODE */
function applyDarkMode(isDark) {
  document.body.classList.toggle("dark", isDark);
  localStorage.setItem("darkMode", isDark ? "on" : "off");
}

function initDarkMode() {
  const saved = localStorage.getItem("darkMode");
  if (saved === "on") {
    document.getElementById("darkModeToggle").checked = true;
    applyDarkMode(true);
  }
}

/*POPULATE DRUG DROPDOWN*/
function populateDrugDropdown() {
  const drugSelect = document.getElementById("drug");
  const species = document.getElementById("species").value;

  drugSelect.innerHTML = `<option value=""></option>`;

  Object.entries(drugData).forEach(([name, drug]) => {
    if (species && !isDrugAllowed(drug, species)) return;

    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    drugSelect.appendChild(opt);
  });

  if ($.fn.select2 && $("#drug").hasClass("select2-hidden-accessible")) {
    $("#drug").select2("destroy");
  }

  $("#drug").select2({
    placeholder: "Search or select a drug",
    allowClear: true,
    width: "100%"
  });

  $("#drug").val(null).trigger("change");
}

/* DRUG SAFETY / LOCKING */
function isDrugAllowed(drug, species) {
  const dose = drug?.doseRate?.[species];

  if (typeof dose !== "number") return false;

  if (species === "rabbit" && drug.rabbitSafety === "contraindicated") {
    return false;
  }

  return true;
}

/* WITHDRAWAL HELPERS */
function parseWithdrawalToDays(value) {
  if (!value) return null;

  const v = value.toLowerCase();
  const n = parseFloat(v);
  if (isNaN(n)) return null;

  if (v.includes("hour")) return n / 24;
  if (v.includes("day")) return n;

  return null;
}

function calculateSafeDate(startDate, withdrawal) {
  if (!startDate) return null;
  const days = parseWithdrawalToDays(withdrawal);
  if (!days) return null;

  const d = new Date(startDate);
  d.setDate(d.getDate() + Math.ceil(days));
  return d.toDateString();
}

/* WITHDRAWAL DISPLAY */
function showWithdrawalInfo(drug, species) {
  const box = document.getElementById("withdrawalInfo");
  const treatmentDate = document.getElementById("treatmentDate")?.value;

  box.style.display = "none";
  box.innerHTML = "";

  const wp = drug.withdrawalPeriod?.[species];
  if (!wp) return;

  let html = `<strong>Withdrawal Period (${species.toUpperCase()}):</strong><br>`;

  ["meat", "milk", "eggs"].forEach(type => {
    if (wp[type]) {
      const safe = calculateSafeDate(treatmentDate, wp[type]);
      html += `• ${type.toUpperCase()}: ${wp[type]}`;
      if (safe) html += ` → <strong>${safe}</strong>`;
      html += `<br>`;
    }
  });

  box.innerHTML = html;
  box.style.display = "block";
}

/* ROUTE WARNINGS */
function checkRouteWarnings(drug, species) {
  const warnings = [];
  const routes = (drug.routeType || []).map(r => r.toLowerCase());

  if (
    species === "rabbit" &&
    routes.includes("oral") &&
    drug.drugClass?.toLowerCase().includes("antibiotic")
  ) {
    warnings.push(
      "⚠️ Oral antibiotics may cause fatal gastrointestinal dysbiosis in rabbits."
    );
  }

  return warnings;
}

/* RISK BADGE */
function getRiskLevel(drug, species) {
  if (species === "rabbit" && drug.rabbitSafety === "contraindicated") {
    return { label: "HIGH RISK", color: "#c62828" };
  }

  if (drug.foodAnimalRestriction) {
    return { label: "CAUTION", color: "#f9a825" };
  }

  return { label: "SAFE", color: "#2e7d32" };
}

function showRiskBadge(drug, species) {
  const badge = document.getElementById("riskBadge");
  if (!badge) return;

  const risk = getRiskLevel(drug, species);
  badge.innerHTML = `
    <span style="
      background:${risk.color};
      color:#fff;
      padding:6px 14px;
      border-radius:16px;
      font-weight:bold;
      font-size:13px;
    ">
      ${risk.label}
    </span>
  `;
}

/* WEIGHT CONVERSION */
function convertWeight(unit) {
  const kg = document.getElementById("weightKg");
  const lb = document.getElementById("weightLb");

  if (unit === "kg") {
    lb.value = kg.value ? (kg.value * 2.20462).toFixed(2) : "";
  } else {
    kg.value = lb.value ? (lb.value * 0.453592).toFixed(2) : "";
  }
}

/* DOSAGE CALCULATION */
function calculateDosage() {
  const weight = parseFloat(document.getElementById("weightKg").value);
  const concentration = parseFloat(document.getElementById("concentration").value);
  const drugName = document.getElementById("drug").value;
  const species = document.getElementById("species").value;

  const result = document.getElementById("result");
  const infoCard = document.getElementById("infoCard");

  if (!weight || !concentration || !drugName || !species) {
    result.textContent = "Please fill all fields correctly.";
    result.style.color = "red";
    infoCard.style.display = "none";
    return;
  }

  const drug = drugData[drugName];
  const doseRate = drug.doseRate[species];

  const mg = weight * doseRate;
  const ml = mg / concentration;

  result.textContent = `Required Dose: ${ml.toFixed(2)} mL (${mg.toFixed(2)} mg)`;
  result.style.color = "black";

  document.getElementById("drugName").textContent = drugName;
  document.getElementById("reaction").textContent = drug.reaction;
  document.getElementById("doseRate").textContent = doseRate;
  document.getElementById("calculatedMg").textContent = mg.toFixed(2);
  document.getElementById("ageRestrictions").textContent = drug.ageRestrictions;
  document.getElementById("administrationRoute").textContent = drug.administrationRoute;

  infoCard.style.display = "block";

  showWithdrawalInfo(drug, species);
  showRiskBadge(drug, species);

  checkRouteWarnings(drug, species).forEach(w => {
    document.getElementById("withdrawalInfo").innerHTML +=
      `<div style="color:red;margin-top:6px;">${w}</div>`;
  });
}

/* EVENT LISTENERS */
window.addEventListener("load", () => {
  initDarkMode();

  document.getElementById("darkModeToggle")
    ?.addEventListener("change", e => applyDarkMode(e.target.checked));

  document.getElementById("species")
    ?.addEventListener("change", populateDrugDropdown);

  const toggle = document.getElementById("customDoseToggle");
  const group = document.getElementById("customDoseGroup");

  if (toggle && group) {
    toggle.addEventListener("change", () => {
      group.style.display = toggle.checked ? "flex" : "none";
    });
  }

  document.getElementById("treatmentDate")
    ?.addEventListener("change", () => {
      const d = document.getElementById("drug").value;
      const s = document.getElementById("species").value;
      if (d && s) showWithdrawalInfo(drugData[d], s);
    });
});
