const API_CANDIDATES = "https://crudcrud.com/api/29490183b9ee4a12a6b8c36708bbfd68/candidates";
const API_VOTES ="https://crudcrud.com/api/29490183b9ee4a12a6b8c36708bbfd68/votes";

 let candidates = [];
  let votes = [];

  // ---------------- Load data on page load ----------------
  window.onload = async () => {
    await loadCandidates();
    await loadVotes();
  };

async function loadCandidates(){
    try {
        const res = await axios.get(API_CANDIDATES); // entire response object
         candidates = res.data; // only array of candidates

         // populate dropdown list
        const select = document.getElementById("candidateSelect");// get html select element
        select.innerHTML = '<option value="">--Select Candidate--</option>'; //remove any previous data in option
        candidates.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c._id;
            opt.textContent=c.name;
            select.appendChild(opt);
        });

                //display candidate list 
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

  } catch (err) {
    console.error(err);
  }

 }
 async function addCandidate(){
     const name = document.getElementById("newCandidate").value.trim();
     if(!name) return alert("Enter Candidate name");

      try {
      await axios.post(API_CANDIDATES, { name });
      document.getElementById("newCandidate").value = ""; // clear the input field for next input
      await loadCandidates(); // load candidatelist with new candidate 
    } catch (err) { console.error(err); }
  }

 async function editCandidate(id) {
  const newName = prompt("Enter new candidate name:");
  if (!newName) return;
  try {
    await axios.put(`${API_CANDIDATES}/${id}`, { name: newName });
    await loadCandidates();
    await loadVotes(); // refresh votes display
  } catch (err) { console.error(err); }
}

async function deleteCandidate(id) {
  try {
    await axios.delete(`${API_CANDIDATES}/${id}`);
    // delete all votes for this candidate
    const res = await axios.get(API_VOTES);
    for (let v of res.data) {
      if (v.candidateId === id) await axios.delete(`${API_VOTES}/${v._id}`);
    }
    await loadCandidates();
    await loadVotes();
  } catch (err) { console.error(err); }
}

async function castVote() {
  const student = document.getElementById("studentName").value.trim();
  const candidateId = document.getElementById("candidateSelect").value;
  if (!student || !candidateId) return alert("Enter student name and select candidate");

  try {
    await axios.post(API_VOTES, { student, candidateId });
    document.getElementById("studentName").value = "";
    await loadVotes();
  } catch (err) { console.error(err); }
}

async function loadVotes() {
  try {
    //  Fetch all votes from the database
    const res = await axios.get(API_VOTES);
    votes = res.data;

    //  Get the results container
    const container = document.getElementById("resultsContainer");
    container.innerHTML = "";

    //  Update total votes
    document.getElementById("totalVotes").textContent = votes.length;

    //  Calculate leader
    let leader = "No votes yet";
    let maxVotes = 0;

    candidates.forEach(c => {
      const candidateVotes = votes.filter(v => v.candidateId === c._id);
      const voteCount = candidateVotes.length;

      if (voteCount > maxVotes) {
        maxVotes = voteCount;
        leader = c.name;
      }

      //  Create candidate container
      const li = document.createElement("li");
      li.innerHTML = `<strong>${c.name}</strong> - ${voteCount} votes`;

      //  Add student list under candidate
      candidateVotes.forEach(v => {
        const studentDiv = document.createElement("div");
        studentDiv.textContent = v.student + " ";

        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.onclick = async () => {
          await axios.delete(`${API_VOTES}/${v._id}`);
          await loadVotes(); // refresh votes after deletion
        };

        studentDiv.appendChild(delBtn);
        li.appendChild(studentDiv);
      });

      container.appendChild(li);
    });

    // Display current leader
    document.getElementById("leader").textContent = leader;

  } catch (err) {
    console.error(err);
  }
}
