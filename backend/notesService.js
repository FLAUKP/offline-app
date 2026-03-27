import { getStore } from "./db.js";

export async function getAllNotes() {
  const store = await getStore();
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// export async function addNote(text) {
// export async function addNote(text, createdAt = new Date().toISOString()) {
//   const store = await getStore("readwrite");
//   return new Promise((resolve, reject) => {
//     const request = store.add({
//       text,
//       createdAt: new Date().toISOString() 
//     });

//     request.onsuccess = () => resolve();
//     request.onerror = () => reject(request.error);
//   });
// }

export async function addNote(text, createdAt = new Date().toISOString()) {
  const store = await getStore("readwrite");
  return new Promise((resolve, reject) => {
    const request = store.add({
      text,
      createdAt   // ✅ Use the passed-in value
    });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}


export async function deleteNote(id) {
  const store = await getStore("readwrite");
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function bulkAddNotes(notesArray) {
  const store = await getStore("readwrite");

  return new Promise((resolve, reject) => {
    notesArray.forEach(note => {
      store.add({
        text: note.text,
        createdAt: note.createdAt || new Date().toISOString()
      });
    });

    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject();
  });
}
