const fields = ["date","outward","subject","name","position","college","duration","location","reporting","opening","details","welcome","closing"];
const $ = id => document.getElementById(id);
const outputMap = {
  outward:"pOutward", subject:"pSubject", name:"pName", position:"pPosition",
  details:"pDetails", college:"pCollege", duration:"pDuration", location:"pLocation",
  reporting:"pReporting", welcome:"pWelcome", closing:"pClosing"
};
function formatDate(value){
  if(!value) return "";
  const [y,m,d]=value.split("-");
  return `${d}/${m}/${y}`;
}
function updatePreview(){
  for(const [inputId,outputId] of Object.entries(outputMap)){
    const value=$(inputId).value.trim();
    $(outputId).textContent=value || ({
      name:"[Candidate Name]", position:"[Position / Role]", college:"[College]",
      duration:"[Duration]", location:"[Location]", reporting:"[Reporting To]"
    }[inputId] || "");
  }
  $("pNameTable").textContent=$("name").value.trim() || "[Candidate Name]";
  $("pPositionTable").textContent=$("position").value.trim() || "[Position / Role]";
  $("pDate").textContent=formatDate($("date").value);
}
fields.forEach(id=>$(id).addEventListener("input",updatePreview));
$("printBtn").addEventListener("click",()=>window.print());
$("resetBtn").addEventListener("click",()=>{
  $("letterForm").reset();
  updatePreview();
});
$("date").value=new Date().toISOString().slice(0,10);
updatePreview();