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

function isToday(dateString) {
  const today = new Date();
  const date = new Date(dateString);

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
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

async function renderHistory() {
  historyList.innerHTML = "";
  const notes = await getAllNotes();

  notes
    .sort((a, b) => b.id - a.id)
    .forEach(note => {
      const li = createNoteElement(note, false);
      historyList.appendChild(li);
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

backBtn.addEventListener("click", () => {
  historyView.style.display = "none";
  mainView.style.display = "block";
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
        alert("Invalid JSON format.");
        return;
      }

      await bulkAddNotes(data);
      alert("Import successful!");
      renderTodayNotes();
    } catch (err) {
      alert("Failed to import JSON.");
    }
  };

  reader.readAsText(file);
});

renderTodayNotes();
