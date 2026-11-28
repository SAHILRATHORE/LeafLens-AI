const fileInput = document.getElementById("fileInput");
const cameraInput = document.getElementById("cameraInput");
const chooseBtn = document.getElementById("chooseBtn");
const cameraBtn = document.getElementById("cameraBtn");
const dropZone = document.getElementById("dropZone");
const previewWrap = document.getElementById("previewWrap");
const preview = document.getElementById("preview");
const uploadPrompt = document.getElementById("uploadPrompt");
const identifyBtn = document.getElementById("identifyBtn");
const removeBtn = document.getElementById("removeBtn");
const newScanBtn = document.getElementById("newScanBtn");
const result = document.getElementById("result");
const statusEl = document.getElementById("status");

let selectedFile = null;
let busy = false;
const MAX_INPUT_BYTES = 2 * 1024 * 1024;

chooseBtn.addEventListener("click", event => { event.stopPropagation(); fileInput.click(); });
cameraBtn.addEventListener("click", event => { event.stopPropagation(); cameraInput.click(); });
dropZone.addEventListener("click", event => {
  if (!event.target.closest("button")) fileInput.click();
});
dropZone.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});
fileInput.addEventListener("change", () => handleFile(fileInput.files?.[0]));
cameraInput.addEventListener("change", () => handleFile(cameraInput.files?.[0]));
removeBtn.addEventListener("click", resetImage);
identifyBtn.addEventListener("click", identifyPlant);
newScanBtn.addEventListener("click", () => {
  resetImage();
  result.hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

["dragenter", "dragover"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add("dragging");
}));
["dragleave", "drop"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove("dragging");
}));
dropZone.addEventListener("drop", event => handleFile(event.dataTransfer.files?.[0]));

function setStatus(message, error = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", error);
}


function handleFile(file) {
  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setStatus("Please choose a JPG, PNG, or WEBP image.", true);
    return;
  }

  if (file.size > MAX_INPUT_BYTES) {
    setStatus("Image is over 2 MB. Please choose a smaller photo.", true);
    return;
  }

  selectedFile = file;

  const reader = new FileReader();

  reader.onload = () => {
    preview.onload = () => {
      uploadPrompt.hidden = true;
      previewWrap.hidden = false;
      identifyBtn.disabled = false;
      result.hidden = true;
      setStatus("Photo ready to identify.");
    };

    preview.onerror = () => {
      selectedFile = null;
      identifyBtn.disabled = true;
      setStatus("Unable to display image. Please try another photo.", true);
    };

    preview.src = reader.result;
  };

  reader.onerror = () => {
    selectedFile = null;
    identifyBtn.disabled = true;
    setStatus("Unable to read image. Please try again.", true);
  };

  reader.readAsDataURL(file);
}



function resetImage() {
  selectedFile = null;

  preview.onload = null;
  preview.onerror = null;
  preview.removeAttribute("src");

  previewWrap.hidden = true;
  uploadPrompt.hidden = false;

  identifyBtn.disabled = true;

  fileInput.value = "";
  cameraInput.value = "";

  setStatus("");
}


async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not process photo.")), "image/jpeg", 0.82);
  });
}

async function identifyPlant() {
  if (!selectedFile || busy) return;
  busy = true;
  identifyBtn.disabled = true;
  setStatus("AI is studying the photo…");

  try {
    const compressed = await shrinkImage(selectedFile);
    const formData = new FormData();
    formData.append("image", compressed, "plant-photo.jpg");

    const response = await fetch("/api/identify", {
      method: "POST",
      body: formData
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
    if (!payload.plant) throw new Error("The server returned an unexpected response.");

    renderPlant(payload.plant);
    setStatus("Identification complete.");
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    setStatus(error.message || "Something went wrong. Please try again.", true);
  } finally {
    busy = false;
    identifyBtn.disabled = !selectedFile;
  }
}

function putText(id, value, fallback = "Not available") {
  document.getElementById(id).textContent =
    (typeof value === "string" && value.trim()) ? value.trim() : fallback;
}

function renderPlant(plant) {
  if (!plant.isPlant) {
    putText("plantName", "No plant identified");
    putText("scientificName", "");
  } else {
    putText("plantName", plant.commonName, "Unknown plant");
    putText("scientificName", plant.scientificName, "Scientific name unavailable");
  }
  putText("plantType", plant.plantType);
  putText("sunlight", plant.sunlight);
  putText("watering", plant.watering);
  putText("habitat", plant.habitat);
  putText("description", plant.description);
  putText("uses", plant.uses);
  putText("fact", plant.funFact);
  putText("benefits", plant.natureBenefits);
}
