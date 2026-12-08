const fields = ["date", "outward", "subject", "name", "position", "college", "duration", "location", "reporting", "opening", "details", "welcome", "closing"];
const $ = id => document.getElementById(id);
const outputMap = {
  outward: "pOutward", subject: "pSubject", name: "pName", position: "pPosition",
  opening: "pOpening", details: "pDetails", college: "pCollege", duration: "pDuration",
  location: "pLocation", reporting: "pReporting", welcome: "pWelcome", closing: "pClosing"
};

let generatedPdf = null;
let generatedFilename = "Offer-Letter.pdf";

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function updatePreview() {
  for (const [inputId, outputId] of Object.entries(outputMap)) {
    const input = $(inputId);
    const output = $(outputId);
    if (!input || !output) continue;
    const value = input.value.trim();
    output.textContent = value || ({
      name: "[Candidate Name]", position: "[Position / Role]", college: "[College]",
      duration: "[Duration]", location: "[Location]"
    }[inputId] || "");
  }
  if ($("pNameTable")) $("pNameTable").textContent = $("name").value.trim() || "[Candidate Name]";
  if ($("pPositionTable")) $("pPositionTable").textContent = $("position").value.trim() || "[Position / Role]";
  if ($("pDate")) $("pDate").textContent = formatDate($("date").value);
}

function makeFilename() {
  const safeName = $("name").value.trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  return `${safeName || "Offer-Letter"}-Offer-Letter.pdf`;
}

async function createPdf() {
  const worker = html2pdf().set({
    margin: 0,
    filename: makeFilename(),
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
  }).from($("letter")).toPdf();
  const pdf = await worker.get("pdf");
  return pdf.output("blob");
}

function downloadPdf() {
  if (!generatedPdf) return;
  const url = URL.createObjectURL(generatedPdf);
  const link = document.createElement("a");
  link.href = url;
  link.download = generatedFilename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showStatus(message, isError = false) {
  const status = $("shareStatus");
  status.textContent = message;
  status.style.color = isError ? "#b42318" : "#16734a";
}

fields.forEach(id => {
  const input = $(id);
  if (input) input.addEventListener("input", () => {
    updatePreview();
    if (generatedPdf) {
      generatedPdf = null;
      $("sharePanel").hidden = true;
    }
  });
});

$("letterForm")?.addEventListener("submit", event => event.preventDefault());
$("downloadBtn")?.addEventListener("click", async () => {
  const button = $("downloadBtn");
  button.disabled = true;
  generatedPdf = null;
  $("sharePanel").hidden = true;
  showStatus("");
  try {
    generatedPdf = await createPdf();
    generatedFilename = makeFilename();
    $("sharePanel").hidden = false;
    downloadPdf();
    $("sharePanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    showStatus(`PDF generation failed: ${error.message || error}`, true);
  } finally {
    button.disabled = false;
  }
});

$("shareDownloadBtn")?.addEventListener("click", downloadPdf);

$("whatsappBtn")?.addEventListener("click", async () => {
  if (!generatedPdf) return;
  const candidate = $("name").value.trim() || "Candidate";
  const position = $("position").value.trim() || "the offered position";
  const message = `Offer letter for ${candidate} - ${position}`;
  const file = new File([generatedPdf], generatedFilename, { type: "application/pdf" });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Offer Letter", text: message });
      showStatus("PDF shared successfully.");
    } catch (error) {
      if (error.name !== "AbortError") showStatus(`WhatsApp sharing failed: ${error.message || error}`, true);
    }
    return;
  }

  downloadPdf();
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  showStatus("Your PDF was downloaded. Attach it in WhatsApp to send it.");
});

$("resetBtn")?.addEventListener("click", () => {
  $("letterForm").reset();
  generatedPdf = null;
  $("sharePanel").hidden = true;
  showStatus("");
  updatePreview();
});

$("date").value = new Date().toISOString().slice(0, 10);
updatePreview();
