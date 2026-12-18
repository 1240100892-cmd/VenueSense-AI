const venues = [
  {
    id: 1,
    name: "Royal Palm Marquee",
    location: "Defence Road",
    type: "Outdoor Marquee",
    capacity: 600,
    perHead: 1650,
    extraFees: 45000,
    rating: 4.7,
    parking: "Large (200+ cars)",
    reviewSummary: "Great open-air ambiance and fast food service."
  },
  {
    id: 2,
    name: "Grand Heritage Banquet",
    location: "Cantt",
    type: "Indoor Banquet Hall",
    capacity: 400,
    perHead: 1900,
    extraFees: 35000,
    rating: 4.8,
    parking: "Medium (80 cars)",
    reviewSummary: "Luxury AC hall with top-rated biryani and stage decor."
  },
  {
    id: 3,
    name: "Pearl Garden Hall",
    location: "Paris Road",
    type: "Indoor Hall",
    capacity: 350,
    perHead: 1400,
    extraFees: 25000,
    rating: 4.3,
    parking: "Limited (40 cars)",
    reviewSummary: "Budget-friendly option, good food but traffic at peak hours."
  },
  {
    id: 4,
    name: "Emerald Crown Marquee",
    location: "Sambrial Road",
    type: "Outdoor Marquee",
    capacity: 900,
    perHead: 1500,
    extraFees: 50000,
    rating: 4.6,
    parking: "Huge (300+ cars)",
    reviewSummary: "Ideal for big weddings and easy highway access."
  },
  {
    id: 5,
    name: "Al-Noor Executive Hall",
    location: "Cantt",
    type: "Indoor Banquet Hall",
    capacity: 250,
    perHead: 1550,
    extraFees: 20000,
    rating: 4.5,
    parking: "Medium (60 cars)",
    reviewSummary: "Clean hall, best suited for birthdays and corporate events."
  },
  {
    id: 6,
    name: "Crystal Palace Marquee",
    location: "Wazirabad Road",
    type: "Outdoor Marquee",
    capacity: 750,
    perHead: 1600,
    extraFees: 40000,
    rating: 4.6,
    parking: "Large (220 cars)",
    reviewSummary: "Modern lighting and spacious seating area."
  },
  {
    id: 7,
    name: "Silver Oaks Banquet",
    location: "Defence Road",
    type: "Indoor Banquet Hall",
    capacity: 300,
    perHead: 1450,
    extraFees: 25000,
    rating: 4.4,
    parking: "Medium (70 cars)",
    reviewSummary: "Reliable service and good value for mid-sized events."
  },
  {
    id: 8,
    name: "Golden Crest Hall",
    location: "Paris Road",
    type: "Indoor Hall",
    capacity: 500,
    perHead: 1750,
    extraFees: 30000,
    rating: 4.5,
    parking: "Medium (90 cars)",
    reviewSummary: "Central location with quality catering."
  }
];

let currentList = [];
let selectedForCompare = [];

document.getElementById("venueForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const selectedLocation = document.getElementById("location").value;
  const eventType = document.getElementById("eventType").value;
  const guests = parseInt(document.getElementById("guests").value);
  const budget = parseInt(document.getElementById("budget").value);
  const preference = document.getElementById("preference").value.toLowerCase();

  let filtered = venues.filter(v => {
    const matchesLoc = selectedLocation === "All" || v.location === selectedLocation;
    const matchesCap = v.capacity >= guests;
    return matchesLoc && matchesCap;
  });

  if (filtered.length === 0) {
    filtered = venues.filter(v => v.capacity >= guests);
  }

  currentList = filtered.map(v => {
    const totalCost = (v.perHead * guests) + v.extraFees;
    const withinBudget = totalCost <= budget;

    let score = v.rating * 20;
    score += withinBudget ? 30 : -25;

    if (preference.includes("outdoor") || preference.includes("marquee")) {
      if (v.type.toLowerCase().includes("marquee")) score += 20;
    }
    if (preference.includes("indoor") || preference.includes("ac") || preference.includes("luxury")) {
      if (v.type.toLowerCase().includes("indoor")) score += 18;
    }
    if (preference.includes("parking") && (v.parking.includes("Large") || v.parking.includes("Huge"))) {
      score += 18;
    }
    if (preference.includes("food") && v.rating >= 4.7) {
      score += 15;
    }
    if (eventType === "Corporate" && v.type.includes("Indoor")) {
      score += 15;
    }

    return { ...v, totalCost, withinBudget, score };
  });

  currentList.sort((a, b) => b.score - a.score);
  selectedForCompare = [];
  document.getElementById("compareSection").classList.add("hidden");
  updateCompareBar();
  displayResults(currentList, guests, budget, eventType);
});

function displayResults(list, guests, budget, eventType) {
  const verdictBox = document.getElementById("aiVerdict");
  const verdictTitle = document.getElementById("verdictTitle");
  const verdictText = document.getElementById("verdictText");
  const budgetTip = document.getElementById("budgetTip");
  const resultsSection = document.getElementById("resultsSection");
  const compareBar = document.getElementById("compareBar");

  resultsSection.innerHTML = "";

  if (list.length === 0) {
    verdictBox.classList.remove("hidden");
    compareBar.classList.add("hidden");
    verdictTitle.textContent = "No Exact Capacity Match Found";
    verdictText.textContent = `No single venue fits ${guests} guests. Try lowering the guest count or choosing a larger marquee area.`;
    budgetTip.textContent = "";
    return;
  }

  compareBar.classList.remove("hidden");
  const best = list[0];
  verdictBox.classList.remove("hidden");
  verdictTitle.textContent = `Best Match: ${best.name} (${best.location})`;

  if (best.withinBudget) {
    const saved = budget - best.totalCost;
    verdictText.textContent = `For your ${eventType} (${guests} guests), "${best.name}" is the top AI pick. Estimated total cost is Rs. ${best.totalCost.toLocaleString()} (including decor/generator fees) with a ${best.rating}/5 rating. Summary: "${best.reviewSummary}"`;
    budgetTip.textContent = `AI Budget Tip: You stay within budget and save Rs. ${saved.toLocaleString()} which can be used for photography or extra stage decor.`;
  } else {
    const extra = best.totalCost - budget;
    verdictText.textContent = `"${best.name}" is the closest fit for your preferences, but its total estimate (Rs. ${best.totalCost.toLocaleString()}) exceeds your budget by Rs. ${extra.toLocaleString()}.`;
    budgetTip.textContent = `AI Budget Tip: Switching to a weekday slot or removing 1 side dish from the menu can save 10%–15%.`;
  }

  list.forEach((v, index) => {
    const card = document.createElement("div");
    card.className = `venue-card ${index === 0 ? "best-match" : ""}`;

    card.innerHTML = `
      <div class="card-top">
        ${index === 0 ? '<span class="match-tag">AI Top Pick</span>' : '<span></span>'}
        <label class="compare-check">
          <input type="checkbox" onchange="toggleCompare(${v.id}, this)"> Compare
        </label>
      </div>
      <h3>${v.name}</h3>
      <p class="venue-location">${v.location} • ${v.type}</p>
      <div class="price-box">
        <div>Per Head: <strong>Rs. ${v.perHead.toLocaleString()}</strong></div>
        <div>Extra Fees (Decor/Gen): Rs. ${v.extraFees.toLocaleString()}</div>
        <div>Total Estimate: <strong class="${v.withinBudget ? "status-ok" : "status-over"}">Rs. ${v.totalCost.toLocaleString()}</strong></div>
      </div>
      <ul class="details-list">
        <li><strong>Capacity:</strong> Up to ${v.capacity} guests</li>
        <li><strong>Parking:</strong> ${v.parking}</li>
        <li><strong>Rating:</strong> ${v.rating} / 5</li>
        <li><strong>Highlights:</strong> ${v.reviewSummary}</li>
      </ul>
    `;
    resultsSection.appendChild(card);
  });
}

function toggleCompare(id, checkbox) {
  if (checkbox.checked) {
    if (selectedForCompare.length >= 2) {
      checkbox.checked = false;
      alert("You can compare 2 venues at a time.");
      return;
    }
    selectedForCompare.push(id);
  } else {
    selectedForCompare = selectedForCompare.filter(item => item !== id);
  }
  updateCompareBar();
}

function updateCompareBar() {
  const countText = document.getElementById("compareCount");
  const btn = document.getElementById("compareBtn");
  countText.textContent = selectedForCompare.length === 2
    ? "2 venues selected — ready to compare!"
    : `Select ${2 - selectedForCompare.length} more venue(s) to compare`;
  btn.disabled = selectedForCompare.length !== 2;
}

document.getElementById("compareBtn").addEventListener("click", function () {
  const v1 = currentList.find(v => v.id === selectedForCompare[0]);
  const v2 = currentList.find(v => v.id === selectedForCompare[1]);
  const winner = v1.score >= v2.score ? v1.name : v2.name;

  document.getElementById("compareTable").innerHTML = `
    <table>
      <tr>
        <th>Feature</th>
        <th>${v1.name}</th>
        <th>${v2.name}</th>
      </tr>
      <tr>
        <td>Location</td>
        <td>${v1.location}</td>
        <td>${v2.location}</td>
      </tr>
      <tr>
        <td>Type</td>
        <td>${v1.type}</td>
        <td>${v2.type}</td>
      </tr>
      <tr>
        <td>Estimated Total</td>
        <td>Rs. ${v1.totalCost.toLocaleString()}</td>
        <td>Rs. ${v2.totalCost.toLocaleString()}</td>
      </tr>
      <tr>
        <td>Capacity</td>
        <td>${v1.capacity} guests</td>
        <td>${v2.capacity} guests</td>
      </tr>
      <tr>
        <td>Parking</td>
        <td>${v1.parking}</td>
        <td>${v2.parking}</td>
      </tr>
      <tr>
        <td>Rating</td>
        <td>${v1.rating} / 5</td>
        <td>${v2.rating} / 5</td>
      </tr>
    </table>
    <p class="tip-text">AI Comparison Verdict: <strong>${winner}</strong> is the better overall match for your event requirements.</p>
  `;
  document.getElementById("compareSection").classList.remove("hidden");
});

document.getElementById("closeCompare").addEventListener("click", function () {
  document.getElementById("compareSection").classList.add("hidden");
});