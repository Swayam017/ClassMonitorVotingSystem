const API_CANDIDATES = "https://crudcrud.com/api/f1f8484920d54ebbb47567778bb03c39/candidates";
const API_VOTES = "https://crudcrud.com/api/f1f8484920d54ebbb47567778bb03c39/votes";

let candidates = [];
let votes = [];

// ---------------- Load data on page load ----------------
window.onload = () => {
  loadCandidates()
    .then(() => loadVotes())
    .catch(err => console.error(err));
};

// ---------------- CANDIDATE FUNCTIONS ----------------
function loadCandidates() {
  return axios.get(API_CANDIDATES)
    .then(res => {
      candidates = res.data;

      // Populate dropdown
      const select = document.getElementById("candidateSelect");
      select.innerHTML = '<option value="">--Select Candidate--</option>';
      candidates.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c._id;
        opt.textContent = c.name;
        select.appendChild(opt);
      });

      // Display candidate list
      const container = document.getElementById("candidateList");
      container.innerHTML = "";
      candidates.forEach(c => {
        const li = document.createElement("li");
        li.innerHTML = `
          ${c.name}
          <button onclick="editCandidate('${c._id}')">Edit</button>
          <button onclick="deleteCandidate('${c._id}')">Delete</button>
        `;
        container.appendChild(li);
      });
    })
    .catch(err => console.error(err));
}

function addCandidate() {
  const name = document.getElementById("newCandidate").value.trim();
  if (!name) return alert("Enter Candidate name");

  return axios.post(API_CANDIDATES, { name })
    .then(() => {
      document.getElementById("newCandidate").value = "";
      return loadCandidates();
    })
    .catch(err => console.error(err));
}

function editCandidate(id) {
  const newName = prompt("Enter new candidate name:");
  if (!newName) return;

  return axios.put(`${API_CANDIDATES}/${id}`, { name: newName })
    .then(() => loadCandidates())
    .then(() => loadVotes())
    .catch(err => console.error(err));
}

function deleteCandidate(id) {
  return axios.delete(`${API_CANDIDATES}/${id}`)
    .then(() => axios.get(API_VOTES))
    .then(res => {
      const deleteVotes = res.data
        .filter(v => v.candidateId === id)
        .map(v => axios.delete(`${API_VOTES}/${v._id}`));
      return Promise.all(deleteVotes);
    })
    .then(() => loadCandidates())
    .then(() => loadVotes())
    .catch(err => console.error(err));
}

// ---------------- VOTE FUNCTIONS ----------------
function castVote() {
  const student = document.getElementById("studentName").value.trim();
  const candidateId = document.getElementById("candidateSelect").value;
  if (!student || !candidateId) return alert("Enter student name and select candidate");

  const alreadyVoted = votes.some(v => v.student.toLowerCase() === student.toLowerCase());
  if (alreadyVoted) {
    alert(`${student} has already voted!`);
    return;
  }
   axios.post(API_VOTES, { student, candidateId })
    .then(() =>{
       document.getElementById("studentName").value = "";
        return loadVotes();
   })
    .catch(err => console.error(err));
}

function loadVotes() {
  return axios.get(API_VOTES)
    .then(res => {
      votes = res.data;

      const container = document.getElementById("resultsContainer");
      container.innerHTML = "";

      document.getElementById("totalVotes").textContent = votes.length;

      let leader = "No votes yet";
      let maxVotes = 0;

      candidates.forEach(c => {
        const candidateVotes = votes.filter(v => v.candidateId === c._id);
        const voteCount = candidateVotes.length;

        if (voteCount > maxVotes) {
          maxVotes = voteCount;
          leader = c.name;
        }

        const li = document.createElement("li");
        li.innerHTML = `<strong>${c.name}</strong> - ${voteCount} votes`;

        candidateVotes.forEach(v => {
          const studentDiv = document.createElement("div");
          studentDiv.textContent = v.student + " ";

          const delBtn = document.createElement("button");
          delBtn.textContent = "Delete";
          delBtn.onclick = () => {
            axios.delete(`${API_VOTES}/${v._id}`)
              .then(() => loadVotes())
              .catch(err => console.error(err));
          };

          studentDiv.appendChild(delBtn);
          li.appendChild(studentDiv);
        });

        container.appendChild(li);
      });

      document.getElementById("leader").textContent = leader;
    })
    .catch(err => console.error(err));
}
