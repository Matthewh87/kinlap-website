// The waitlist. One email address goes to Kinlap's server, and nothing else does.
// No key stands here, and none belongs here. The page never says that an address was saved when it wasn't.
const WAITLIST = "https://fltmtwhbpejtcuxktcqc.supabase.co/functions/v1/join-waitlist";

const SAY = {
  invalid_email: "Enter an email address, like name@example.com.",
  rate_limited: "A lot of people are joining right now. Try again in an hour.",
};

const open = document.getElementById("open");
const form = document.getElementById("waitlist");
const email = document.getElementById("email");
const send = form.querySelector("button");
const note = document.getElementById("note");
const privacy = document.getElementById("privacy");

function close() {
  form.hidden = privacy.hidden = true; open.hidden = false; note.textContent = "";
  open.setAttribute("aria-expanded", "false"); open.focus();
}

open.addEventListener("click", () => {
  open.hidden = true; form.hidden = privacy.hidden = false;
  open.setAttribute("aria-expanded", "true"); email.focus();
});
form.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
email.addEventListener("input", () => { note.textContent = ""; email.removeAttribute("aria-invalid"); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const address = email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    note.textContent = SAY.invalid_email;
    email.setAttribute("aria-invalid", "true"); email.focus();
    return;
  }
  send.disabled = true;
  try {
    const res = await fetch(WAITLIST, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address }),
      credentials: "omit", // no cookie is sent, and none of the server's is kept
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({}));
      note.textContent = SAY[error] ?? "That didn’t go through. Try again.";
      return;
    }
    form.hidden = true; note.classList.add("done"); note.textContent = "You’re on the list.";
  } catch {
    note.textContent = "That didn’t go through. Try again.";
  } finally { send.disabled = false; }
});
