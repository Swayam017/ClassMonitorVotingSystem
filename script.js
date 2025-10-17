// Load data or initialize
let candidates = JSON.parse(localStorage.getItem("candidates")) || {
  manaswini: { votes: 0, voters: [] },
  swayamprava: { votes: 0, voters: [] },
  rahul: { votes: 0, voters: [] }
};

// Cast vote
function castVote() {
  const nameInput = document.getElementById("studentName");
  const name = nameInput.value.trim();
  const selectedCandidate = document.getElementById("candidateSelect").value;

  if (!name || !selectedCandidate) {
    alert("Please enter your name and select a candidate!");
    return;
  }

  // Prevent double voting
  for (const candidate in candidates) {
    if (candidates[candidate].voters.includes(name)) {
      alert("You have already voted!");
      return;
    }
  }

  candidates[selectedCandidate].votes++;
  candidates[selectedCandidate].voters.push(name);

  saveAndRefresh();
  nameInput.value = "";
  document.getElementById("candidateSelect").value = "";
}

// Delete a voter (no alert)
function deleteVoter(candidateKey, voterName) {
  candidates[candidateKey].voters = candidates[candidateKey].voters.filter(v => v !== voterName);
  if (candidates[candidateKey].votes > 0) candidates[candidateKey].votes--;

  saveAndRefresh();
}

// Save to localStorage and refresh UI
function saveAndRefresh() {
  localStorage.setItem("candidates", JSON.stringify(candidates));
  updateDisplay();
}

// Calculate summary (total votes + leader)
function calculateSummary() {
  let totalVotes = 0;
  let maxVotes = 0;
  let leaders = [];

  for (const candidate in candidates) {
    totalVotes += candidates[candidate].votes;

    if (candidates[candidate].votes > maxVotes) {
      maxVotes = candidates[candidate].votes;
      leaders = [candidate];
    } else if (candidates[candidate].votes === maxVotes && maxVotes > 0) {
      leaders.push(candidate);
    }
  }

  document.getElementById("totalVotes").innerText = totalVotes;

  if (leaders.length === 0) {
    document.getElementById("leader").innerText = "No votes yet";
  } else if (leaders.length === 1) {
    document.getElementById("leader").innerText = capitalize(leaders[0]);
  } else {
    document.getElementById("leader").innerText =
      "Tie between " + leaders.map(capitalize).join(" & ");
  }
}

// Update display dynamically
function updateDisplay() {
  const container = document.getElementById("resultsContainer");
  container.innerHTML = "";

  for (const candidateKey in candidates) {
    const { votes, voters } = candidates[candidateKey];

    const card = document.createElement("div");
    card.className = "result-card";

    const title = document.createElement("h3");
    title.innerText = capitalize(candidateKey);
    card.appendChild(title);

    const votesP = document.createElement("p");
    votesP.innerHTML = `<strong>Votes:</strong> ${votes}`;
    card.appendChild(votesP);

    if (voters.length) {
      const ul = document.createElement("ul");
      ul.className = "voters-list";

      voters.forEach(voter => {
        const li = document.createElement("li");
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        li.style.alignItems = "center";

        const nameSpan = document.createElement("span");
        nameSpan.innerText = voter;

        const delBtn = document.createElement("button");
        delBtn.className = "delete-btn";
        delBtn.type = "button";
        delBtn.innerText = "❌";

        // Remove voter instantly
        delBtn.addEventListener("click", () => deleteVoter(candidateKey, voter));

        li.appendChild(nameSpan);
        li.appendChild(delBtn);
        ul.appendChild(li);
      });

      card.appendChild(ul);
    } else {
      const p = document.createElement("p");
      p.className = "voters";
      p.innerText = "No votes yet";
      card.appendChild(p);
    }

    container.appendChild(card);
  }

  calculateSummary();
}

// Helper
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Initialize
window.addEventListener("DOMContentLoaded", updateDisplay);
