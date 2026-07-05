
(function(){
  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navEntry ? navEntry.type === 'reload' : performance.navigation && performance.navigation.type === 1;
  const path = window.location.pathname.toLowerCase();
  const isHome = path.endsWith('/') || path.endsWith('/index.html');
  if (isReload && !isHome) window.location.replace('index.html');
})();

function loginUser(event){
  event.preventDefault();
  const email=document.getElementById('email')?.value.trim();
  const password=document.getElementById('password')?.value.trim();
  if(!email||!password){alert('Ju lutem plotësoni email-in dhe fjalëkalimin.');return;}
  localStorage.setItem('aiMentorUser',email);
  if(!localStorage.getItem('aiMentorName')) localStorage.setItem('aiMentorName','Student');
  window.location.href='dashboard.html';
}
function registerUser(event){
  event.preventDefault();
  const name=document.getElementById('name')?.value.trim();
  const email=document.getElementById('email')?.value.trim();
  const password=document.getElementById('password')?.value.trim();
  if(!name||!email||!password){alert('Ju lutem plotësoni të gjitha fushat.');return;}
  localStorage.setItem('aiMentorName',name);
  localStorage.setItem('aiMentorUser',email);
  window.location.href='dashboard.html';
}
function logoutUser(){localStorage.removeItem('aiMentorUser');window.location.href='index.html';}
function getAIResponse(message){
  const text=message.toLowerCase();
  if(text.includes('pershendetje')||text.includes('përshëndetje')||text.includes('hello')||text.includes('hi')) return 'Përshëndetje. Unë jam AI Mentor. Mund të të ndihmoj me planifikimin e studimit, kuize, PDF Chat ose përzgjedhjen e kurseve.';
  if(text.includes('kuiz')||text.includes('quiz')) return 'Për të krijuar një kuiz, hap modulin Quiz AI, zgjidh lëndën dhe nivelin e vështirësisë. Rezultati llogaritet automatikisht.';
  if(text.includes('pdf')) return 'Në PDF Chat mund të ngarkosh një dokument. Sistemi gjeneron përmbledhje, nxjerr konceptet kryesore dhe ofron përgjigje mbi dokumentin.';
  if(text.includes('progres')) return 'Progresi llogaritet nga kurset, kuizet e përfunduara, aktiviteti javor dhe orët e studimit.';
  if(text.includes('databaza')||text.includes('sql')) return 'Për Databaza rekomandohet të përsërisësh çelësat, normalizimin dhe komandat SELECT, JOIN, GROUP BY dhe HAVING.';
  if(text.includes('programim')||text.includes('web')) return 'Për Programim në Web fokusoju te HTML semantik, CSS responsive layout dhe JavaScript DOM.';
  return 'Kjo është një përgjigje të personalizuara nga asistenti AI. Në një version real, këtu mund të integrohet një API e Inteligjencës Artificiale për përgjigje më të avancuara.';
}
