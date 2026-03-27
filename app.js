import {
  getAllNotes,
  addNote,
  deleteNote,
  bulkAddNotes
} from "./backend/notesService.js";

const form = document.getElementById("note-form");
const input = document.getElementById("note-input");
const notesList = document.getElementById("notes-list");
const historyList = document.getElementById("history-list");

const historyBtn = document.getElementById("history-btn");
const backBtn = document.getElementById("back-btn");

const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");

const mainView = document.getElementById("main-view");
const historyView = document.getElementById("history-view");
const deleteSelectedBtn = document.getElementById("delete-selected-btn");

const toast = document.getElementById("toast");
const undoBtn = document.getElementById("undo-btn");
const trashBtn = document.getElementById("trash-btn");
const trashView = document.getElementById("trash-view");
const trashList = document.getElementById("trash-list");
const backFromTrashBtn = document.getElementById("back-from-trash-btn");
const emptyTrashBtn = document.getElementById("empty-trash-btn");

let trash = [];
let lastDeleted = [];

function isToday(dateString) {
  const today = new Date();
  const date = new Date(dateString);

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

async function renderTodayNotes() {
  notesList.innerHTML = "";
  const notes = await getAllNotes();

  notes
    .filter(note => isToday(note.createdAt))
    .sort((a, b) => b.id - a.id)
    .forEach(note => {
      const li = createNoteElement(note, true);
      notesList.appendChild(li);
    });
}

// async function renderHistory() {
//   historyList.innerHTML = "";
//   const notes = await getAllNotes();

//   notes
//     .sort((a, b) => b.id - a.id)
//     .forEach(note => {
//       const li = createNoteElement(note, false);
//       historyList.appendChild(li);
//     });
// }

async function renderHistory() {
  historyList.innerHTML = "";

  const notes = await getAllNotes();

  // Sort newest first
  notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Group by date (YYYY-MM-DD)
  const grouped = {};

  notes.forEach(note => {
    const dateKey = new Date(note.createdAt).toISOString().split("T")[0];
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(note);
  });

  // Render groups
  Object.keys(grouped).forEach(date => {
    const section = document.createElement("div");
    section.style.marginBottom = "15px";

    const header = document.createElement("h4");
    header.textContent = date;
    section.appendChild(header);

    grouped[date].forEach(note => {
      const wrapper = document.createElement("div");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = note.id;
      checkbox.classList.add("history-checkbox");

      const label = document.createElement("span");
      const time = new Date(note.createdAt).toLocaleTimeString();
      label.textContent = ` ${note.text} (${time})`;

      wrapper.appendChild(checkbox);
      wrapper.appendChild(label);

      section.appendChild(wrapper);
    });

    historyList.appendChild(section);
  });
}

function createNoteElement(note, allowDelete) {
  const li = document.createElement("li");

  const textSpan = document.createElement("span");
  const date = new Date(note.createdAt).toLocaleString();
  textSpan.textContent = `${note.text} (${date})`;

  li.appendChild(textSpan);

  if (allowDelete) {
    const btn = document.createElement("button");
    btn.textContent = "X";
    btn.onclick = async () => {
      await deleteNote(note.id);
      renderTodayNotes();
    };
    li.appendChild(btn);
  }

  return li;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  await addNote(text);
  input.value = "";
  renderTodayNotes();
});

historyBtn.addEventListener("click", async () => {
  mainView.style.display = "none";
  historyView.style.display = "block";
  renderHistory();
});

// backBtn.addEventListener("click", () => {
//   historyView.style.display = "none";
//   mainView.style.display = "block";
// });

backBtn.addEventListener("click", async () => {
  historyView.style.display = "none";
  mainView.style.display = "block";

  // ✅ Refresh today's notes when returning
  await renderTodayNotes();
});


exportBtn.addEventListener("click", async () => {
  const notes = await getAllNotes();
  const blob = new Blob([JSON.stringify(notes, null, 2)], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "offline-notes-backup.json";
  a.click();

  URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
  importFile.click();
});

importFile.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);

      if (!Array.isArray(data)) {
        showToast("Invalid JSON format.");
        return;
      }

      await bulkAddNotes(data);
      showToast("Import successful!");
      renderTodayNotes();
    } catch (err) {
      showToast("Failed to import JSON.");
    }
  };

  reader.readAsText(file);
});

// deleteSelectedBtn.addEventListener("click", async () => {
//   const checkboxes = document.querySelectorAll(".history-checkbox:checked");

//   if (checkboxes.length === 0) {
//     alert("No notes selected.");
//     return;
//   }

//   if (!confirm("Delete selected notes?")) return;

//   for (let cb of checkboxes) {
//     await deleteNote(Number(cb.value));
//   }

//   await renderHistory();
//   await renderTodayNotes();

// });

// deleteSelectedBtn.addEventListener("click", async () => {
//   const checkboxes = document.querySelectorAll(".history-checkbox:checked");

//   if (checkboxes.length === 0) {
//     showToast("No notes selected.");
//     return;
//   }

//   lastDeleted = [];

//   for (let cb of checkboxes) {
//     const id = Number(cb.value);
//     const note = (await getAllNotes()).find(n => n.id === id);
//     if (note) {
//       trash.push(note);
//       lastDeleted.push(note);
//       await deleteNote(id);

//       // Animate removal
//       cb.parentElement.classList.add("fade-out");
//     }
//   }

//   setTimeout(async () => {
//     await renderHistory();
//     await renderTodayNotes();
//   }, 400);

//   undoBtn.style.display = "inline-block";
//   showToast("Moved to Trash");
// });

deleteSelectedBtn.addEventListener("click", async () => {
  const checkboxes = document.querySelectorAll(".history-checkbox:checked");

  if (checkboxes.length === 0) {
    showToast("No notes selected.");
    return;
  }

  const allNotes = await getAllNotes(); // ✅ fetch once
  lastDeleted = [];

  for (let cb of checkboxes) {
    const id = Number(cb.value);
    const note = allNotes.find(n => n.id === id);

    if (note) {
      trash.push(note);
      lastDeleted.push(note);
      await deleteNote(id);

      cb.parentElement.classList.add("fade-out");
    }
  }

  setTimeout(async () => {
    await renderHistory();
    await renderTodayNotes();
  }, 400);

  undoBtn.style.display = "inline-block";
  showToast("Moved to Trash");
});


undoBtn.addEventListener("click", async () => {
  for (let note of lastDeleted) {
    await addNote(note.text, note.createdAt);
  }

  trash = trash.filter(t => !lastDeleted.includes(t));
  lastDeleted = [];
  undoBtn.style.display = "none";

  await renderHistory();
  await renderTodayNotes();

  showToast("Undo successful");
});

function renderTrash() {
  trashList.innerHTML = "";

  if (trash.length === 0) {
    trashList.textContent = "Trash is empty.";
    return;
  }

  trash.forEach(note => {
    const div = document.createElement("div");
    div.textContent = `${note.text} (${new Date(note.createdAt).toLocaleString()})`;
    trashList.appendChild(div);
  });
}


// trashBtn.addEventListener("click", () => {
//   mainView.style.display = "none";
//   historyView.style.display = "none";
//   trashView.style.display = "block";
//   renderTrash();
// });

trashBtn.addEventListener("click", () => {
  mainView.style.display = "none";
  historyView.style.display = "none";
  trashView.style.display = "block";
  undoBtn.style.display = "none";
  renderTrash();
});

backFromTrashBtn.addEventListener("click", () => {
  trashView.style.display = "none";
  mainView.style.display = "block";
});


emptyTrashBtn.addEventListener("click", () => {
  trash = [];
  renderTrash();
  showToast("Trash emptied");
});


renderTodayNotes();
