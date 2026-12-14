/*
  Gallery-specific interaction module for notes.html.
  It makes photo cards accessible by mouse, touch, and keyboard, and converts a
  user-selected local image into an additional card without uploading it to a server.
*/
// Cards can be flipped by click/tap or keyboard, not only mouse hover.
(function galleryInteractions() {
  // Reusable handler: clicking a card or pressing Enter/Space toggles its flipped state.
  const attachFlip = (card) => {
    // Shared helper lets both built-in cards and uploaded cards use the same flip behaviour.
    const flip = () => card.classList.toggle("is-flipped");
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (event) => {
      // Enter and Space reproduce normal button keyboard behaviour for an accessible card.
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(); }
    });
  };
  document.querySelectorAll(".gallery-card:not(.add-card)").forEach(attachFlip);
  // Apply the helper to all existing photo cards, excluding the file-upload control.

  const addCard = document.getElementById("addCard");
  const input = document.getElementById("photoInput");
  // addCard is the visual control; input is the hidden native file selector.
  if (!addCard || !input) return;
  // Use the styled card to open the hidden native file picker.
  addCard.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const file = input.files[0];
    // This guard handles the case where the file picker was cancelled.
    if (!file) return;
    // FileReader converts the chosen local image into a data URL that an <img> can display.
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      // Build a new gallery card entirely in memory, then insert it before the add-photo card.
      const card = document.createElement("article");
      card.className = "gallery-card is-user-photo";
      // Reusing gallery-card makes the generated element inherit the existing CSS layout and flip effect.
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Show your uploaded photo");
      card.innerHTML = `<div class="card-inner"><div class="card-front"><img src="${reader.result}" alt="Your gallery upload"><div class="card-overlay"><span class="card-tag">Personal · 2026</span><h3>Your Photo</h3></div></div><div class="card-back"><h3>Your Photo</h3><p>Added to this gallery from your device.</p><span class="card-meta">Local upload</span></div></div>`;
      attachFlip(card);
      addCard.before(card);
      // Keep the add-photo control at the end of the grid by inserting before it.
      input.value = "";
      // Resetting permits the user to choose the same file again later.
    });
    // Start asynchronous reading of the selected image; the load listener runs when it finishes.
    reader.readAsDataURL(file);
  });
})();
