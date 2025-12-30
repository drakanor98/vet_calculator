const kgInput = document.getElementById("f_weightKg");
const lbInput = document.getElementById("f_weightLb");
const bloodToggle = document.getElementById("bloodToggle");
const bloodSection = document.getElementById("bloodSection");
const calcBtn = document.getElementById("calcBtn");
const breakdownCard = document.getElementById("fluidBreakdownCard");
const referenceCard = document.getElementById("referenceCard");

/* Weight conversion */
kgInput.addEventListener("input", () => {
  if (kgInput.value) lbInput.value = (kgInput.value * 2.2).toFixed(2);
});

lbInput.addEventListener("input", () => {
  if (lbInput.value) kgInput.value = (lbInput.value / 2.2).toFixed(2);
});

/* Blood toggle */
bloodToggle.addEventListener("change", () => {
  bloodSection.style.display = bloodToggle.checked ? "block" : "none";
});

/* Calculate */
calcBtn.addEventListener("click", () => {
  const kg = parseFloat(kgInput.value);
  const species = document.getElementById("f_species").value;
  const dehydration = parseFloat(document.getElementById("dehydration").value) / 100;
  const ongoing = parseFloat(document.getElementById("ongoingLoss").value) || 0;
  const hours = parseInt(document.getElementById("hours").value);

  if (!kg || !species || !dehydration) {
    alert("Please complete weight, species and dehydration.");
    return;
  }

  const maintenanceRates = {
    dog: 60,
    cat: 50,
    horse: 50,
    sheep: 40,
    goat: 45,
    cow: 30
  };

  const maintenance = kg * maintenanceRates[species];
  const deficit = kg * dehydration * 1000;
  const ongoingTotal = ongoing * hours;

  let bloodVolume = 0;
  if (bloodToggle.checked) {
    const cur = parseFloat(document.getElementById("currentPCV").value);
    const tgt = parseFloat(document.getElementById("targetPCV").value);
    const donor = parseFloat(document.getElementById("donorPCV").value);
    const bloodVolKg =
      (species === "dog" || species === "cat") ? 90 :
      (species === "horse") ? 70 : 65;

    bloodVolume = ((tgt - cur) / donor) * (kg * bloodVolKg);
  }

  const total = maintenance + deficit + ongoingTotal + bloodVolume;
  const rate = total / hours;

  document.getElementById("maintenanceMlDay").textContent = maintenance.toFixed(0);
  document.getElementById("deficitMl").textContent = deficit.toFixed(0);
  document.getElementById("ongoingTotalMl").textContent = ongoingTotal.toFixed(0);
  document.getElementById("bloodVolumeMl").textContent = bloodVolume.toFixed(0);
  document.getElementById("totalMl").textContent = total.toFixed(0);
  document.getElementById("mlPerHour").textContent = rate.toFixed(1);

  /* Reveal results and reference */
  breakdownCard.style.display = "block";
  referenceCard.style.display = "block";
});

/* Dark mode sync */
const toggle = document.getElementById("darkToggle");
if (localStorage.getItem("darkMode") === "on") {
  document.body.classList.add("dark");
  toggle.checked = true;
}

toggle.addEventListener("change", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", toggle.checked ? "on" : "off");
});
