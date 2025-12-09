const API = "http://localhost:3000";

const form = document.getElementById("appointmentForm");
const list = document.getElementById("list");
const msg = document.getElementById("message");
const refreshBtn = document.getElementById("refresh");

const modal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");

// load
window.addEventListener("DOMContentLoaded", () => {
  load();
});

// create
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    date: document.getElementById("date").value,
    time: document.getElementById("time").value,
  };

  const res = await fetch(`${API}/appointment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  msg.textContent = await res.text();
  form.reset();
  load();
});

refreshBtn.addEventListener("click", load);

async function load() {
  const res = await fetch(`${API}/appointments`);
  const items = await res.json();
  renderList(items);
}

function renderList(items) {
  list.innerHTML = "";
  const tpl = document.getElementById("item-template");
  items.forEach((it) => {
    const li = tpl.content.firstElementChild.cloneNode(true);
    li.querySelector(".name").textContent = `${it.name} • ${it.email}`;
    li.querySelector(".meta").textContent =
      `${it.phone} – ${it.date} ${it.time}`;

    // edit
    li.querySelector(".edit").addEventListener("click", () => openEdit(it));
    // delete
    li.querySelector(".delete").addEventListener("click", () => remove(it.id));

    list.appendChild(li);
  });
}

function openEdit(it) {
  document.getElementById("edit-id").value = it.id;
  document.getElementById("edit-name").value = it.name;
  document.getElementById("edit-email").value = it.email;
  document.getElementById("edit-phone").value = it.phone;
  document.getElementById("edit-date").value = it.date;
  document.getElementById("edit-time").value = it.time;
  modal.showModal();
}

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("edit-id").value;
  const payload = {
    id,
    name: document.getElementById("edit-name").value,
    email: document.getElementById("edit-email").value,
    phone: document.getElementById("edit-phone").value,
    date: document.getElementById("edit-date").value,
    time: document.getElementById("edit-time").value,
  };
  await fetch(`${API}/appointment/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  modal.close();
  load();
});

async function remove(id) {
  if (!confirm("Delete this appointment?")) return;
  await fetch(`${API}/appointment/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  load();
}
