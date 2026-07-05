
const savedName = localStorage.getItem('aiMentorName') || 'Student';
const savedEmail = localStorage.getItem('aiMentorUser') || 'student@example.com';

document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = savedName);
document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = savedEmail);
document.querySelectorAll('[data-user-initial]').forEach(el => el.textContent = savedName.charAt(0).toUpperCase());

const notificationBtn = document.getElementById('notificationBtn');
const notificationsPanel = document.getElementById('notificationsPanel');
const profileBtn = document.getElementById('profileBtn');
const profilePanel = document.getElementById('profilePanel');

if (notificationBtn && notificationsPanel) {
  notificationBtn.addEventListener('click', e => {
    e.stopPropagation();
    notificationsPanel.classList.toggle('show');
    profilePanel?.classList.remove('show');
  });
}
if (profileBtn && profilePanel) {
  profileBtn.addEventListener('click', e => {
    e.stopPropagation();
    profilePanel.classList.toggle('show');
    notificationsPanel?.classList.remove('show');
  });
}
document.addEventListener('click', e => {
  if (!e.target.closest('.notification-wrapper') && !e.target.closest('.profile-wrapper')) {
    notificationsPanel?.classList.remove('show');
    profilePanel?.classList.remove('show');
  }
});

function addMessage(text, cls, container) {
  const div = document.createElement('div');
  div.className = cls;
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

// Course search
const courseSearch = document.getElementById('courseSearch');
if (courseSearch) {
  courseSearch.addEventListener('input', () => {
    const term = courseSearch.value.toLowerCase();
    document.querySelectorAll('[data-course-card]').forEach(card => {
      card.style.display = card.textContent.toLowerCase().includes(term) ? '' : 'none';
    });
  });
}

// Course detail dynamic content
const courseTitle = document.getElementById('courseTitle');
if (courseTitle && window.aiMentorCourses) {
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'ai';
  const course = window.aiMentorCourses.find(c => c.id === id) || window.aiMentorCourses[0];
  document.title = `${course.title} | AI Mentor`;
  courseTitle.textContent = course.title;
  document.querySelector('.dashboard-header h1').textContent = course.title;
  document.getElementById('courseDesc').textContent = course.desc;
  document.getElementById('courseChapterCount').textContent = `${course.chapters.length} kapituj`;
  document.getElementById('courseProgressText').textContent = `Progres ${course.progress}%`;
  document.getElementById('courseProgress').textContent = `${course.progress}%`;
  document.getElementById('courseCircle').style.background = `conic-gradient(#38BDF8 ${course.progress}%, #15213A 0)`;
  document.getElementById('courseProgressInfo').textContent = `Ke përfunduar rreth ${course.progress}% të këtij kursi.`;
  document.getElementById('courseQuizLink').href = `quiz.html?course=${course.id}`;
  const list = document.getElementById('chaptersList');
  list.innerHTML = '';
  course.chapters.forEach((chapter, index) => {
    const item = document.createElement('div');
    item.className = `chapter-item ${index < 1 ? 'completed' : index === 1 ? 'active-chapter' : ''}`;
    item.innerHTML = `<i class="fa-solid ${index < 1 ? 'fa-check' : index === 1 ? 'fa-play' : 'fa-book'}"></i><div><h3>${chapter}</h3><p>Material mësimor, shembuj praktikë dhe pyetje kontrolli për këtë kapitull.</p></div>`;
    list.appendChild(item);
  });
}

// Chatbot
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');
if (chatForm && chatInput && chatMessages) {
  chatForm.addEventListener('submit', e => {
    e.preventDefault();
    const msg = chatInput.value.trim();
    if (!msg) return;
    addMessage(msg, 'user-message', chatMessages);
    chatInput.value = '';
    const typing = document.createElement('div');
    typing.className = 'bot-message typing-message';
    typing.textContent = 'AI Mentor po shkruan...';
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    setTimeout(() => {
      typing.remove();
      addMessage(getAIResponse(msg), 'bot-message', chatMessages);
    }, 700);
  });
}
document.querySelectorAll('.suggestion-list button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (chatInput && chatForm) {
      chatInput.value = btn.textContent.trim();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });
});

// Quiz
const generateQuizBtn = document.getElementById('generateQuiz');
const quizTopic = document.getElementById('quizTopic');
const quizOutput = document.getElementById('quizOutput');
const quizCount = document.getElementById('quizCount');
if (quizTopic && window.aiMentorCourses) {
  const preselected = new URLSearchParams(location.search).get('course');
  if (preselected) quizTopic.value = preselected;
}
function buildQuestion(course, index) {
  const chapter = course.chapters[index % course.chapters.length];
  return {
    q: `Cili pohim lidhet më mirë me kapitullin "${chapter}" në lëndën ${course.title}?`,
    a: [`Konceptet kryesore të kapitullit dhe zbatimi i tyre praktik`, 'Një temë pa lidhje me kursin', 'Një element vetëm grafik i platformës'],
    c: 0
  };
}
if (generateQuizBtn && quizTopic && quizOutput) {
  generateQuizBtn.addEventListener('click', () => {
    const course = (window.aiMentorCourses || []).find(c => c.id === quizTopic.value) || (window.aiMentorCourses || [])[0];
    const count = Math.min(Number(quizCount?.value || 5), 10);
    const questions = Array.from({length: count}, (_, i) => buildQuestion(course, i));
    quizOutput.innerHTML = '';
    questions.forEach((item, i) => {
      const div = document.createElement('div');
      div.className = 'quiz-question';
      div.innerHTML = `<strong>Pyetja ${i + 1}:</strong><p>${item.q}</p>` + item.a.map((answer, idx) => `<label><input type="radio" name="q${i}" value="${idx}"> ${answer}</label>`).join('');
      quizOutput.appendChild(div);
    });
    const submit = document.createElement('button');
    submit.className = 'dashboard-btn';
    submit.type = 'button';
    submit.textContent = 'Shiko rezultatin';
    submit.addEventListener('click', () => {
      let score = 0;
      questions.forEach((item, i) => {
        const selected = document.querySelector(`input[name="q${i}"]:checked`);
        if (selected && Number(selected.value) === item.c) score++;
      });
      const percent = Math.round((score / questions.length) * 100);
      let result = document.querySelector('.quiz-result-card');
      if (!result) {
        result = document.createElement('div');
        result.className = 'quiz-result-card';
        quizOutput.appendChild(result);
      }
      result.innerHTML = `<strong>Rezultati:</strong> ${score}/${questions.length} përgjigje të sakta. Saktësia: ${percent}%.`;
    });
    quizOutput.appendChild(submit);
  });
}

// PDF Chat functionality
const pdfInput = document.getElementById('pdfInput');
const pdfFileInfo = document.getElementById('pdfFileInfo');
const pdfProgressBar = document.getElementById('pdfProgressBar');
const pdfSummaryCard = document.getElementById('pdfSummaryCard');
let uploadedPdfName = '';
if (pdfInput) {
  pdfInput.addEventListener('change', () => {
    uploadedPdfName = pdfInput.files[0]?.name || '';
    if (!uploadedPdfName) return;
    pdfFileInfo.textContent = `Dokumenti i ngarkuar: ${uploadedPdfName}`;
    pdfProgressBar.style.width = '100%';
    pdfSummaryCard.innerHTML = `<h3>Përmbledhje e dokumentit</h3><p>Dokumenti "${uploadedPdfName}" u analizua me sukses. Sistemi identifikoi këto pika kryesore:</p><ul><li>Temat kryesore të dokumentit</li><li>Koncepte për përsëritje</li><li>Pyetje të mundshme për kuiz</li></ul>`;
  });
}
const pdfChatForm = document.getElementById('pdfChatForm');
const pdfQuestion = document.getElementById('pdfQuestion');
const pdfChatMessages = document.getElementById('pdfChatMessages');
if (pdfChatForm && pdfQuestion && pdfChatMessages) {
  pdfChatForm.addEventListener('submit', e => {
    e.preventDefault();
    const question = pdfQuestion.value.trim();
    if (!question) return;
    addMessage(question, 'user-message', pdfChatMessages);
    pdfQuestion.value = '';
    const fileText = uploadedPdfName || 'dokumenti i ngarkuar';
    setTimeout(() => {
      let answer = `Bazuar në ${fileText}, përgjigjja lidhet me konceptet kryesore të materialit.`;
      if (question.toLowerCase().includes('përmbledh') || question.toLowerCase().includes('summary')) answer = `${fileText}: përmbledhja tregon që dokumenti trajton disa koncepte kryesore që mund të kthehen në kapituj studimi dhe pyetje kontrolli.`;
      if (question.toLowerCase().includes('pyetje') || question.toLowerCase().includes('kuiz')) answer = `Nga ${fileText} mund të krijohen pyetje për përkufizime, krahasime dhe zbatim praktik të koncepteve.`;
      addMessage(answer, 'bot-message', pdfChatMessages);
    }, 500);
  });
}

// Language Tutor
let selectedLanguage = 'English';
document.querySelectorAll('.language-course-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.language-course-card').forEach(c => c.classList.remove('active-language'));
    card.classList.add('active-language');
    selectedLanguage = card.dataset.language || 'English';
    const conv = document.getElementById('languageConversation');
    if (conv) addMessage(`${selectedLanguage} Tutor u aktivizua.`, 'bot-message', conv);
  });
});
const languageForm = document.getElementById('languageForm');
const languageInput = document.getElementById('languageInput');
const languageMode = document.getElementById('languageMode');
const languageConversation = document.getElementById('languageConversation');
if (languageForm && languageInput && languageConversation) {
  languageForm.addEventListener('submit', e => {
    e.preventDefault();
    const text = languageInput.value.trim();
    const mode = languageMode.value;
    if (!text && mode !== 'exercise') return;
    if (text) addMessage(text, 'user-message', languageConversation);
    let response = '';
    if (mode === 'correct') response = `${selectedLanguage} Tutor: Fjalia u kontrollua. Sugjerim: përdor strukturë më të qartë dhe kontrollo rendin e fjalëve.`;
    if (mode === 'exercise') response = `${selectedLanguage} Tutor: Ushtrim: shkruaj 3 fjali të shkurtra për rutinën tënde ditore dhe përdor kohën e tashme.`;
    if (mode === 'translate') response = `${selectedLanguage} Tutor: Përkthimi në shqip do të shfaqej këtu, bazuar në tekstin që shkruajte.`;
    addMessage(response, 'bot-message', languageConversation);
    languageInput.value = '';
  });
}

// Settings save
const settingsSaveBtn = document.querySelector('.settings-card .dashboard-btn');
if (settingsSaveBtn && window.location.pathname.toLowerCase().includes('settings')) {
  const inputs = document.querySelectorAll('.settings-card .input-group input');
  if (inputs[0]) inputs[0].value = savedName;
  if (inputs[1]) inputs[1].value = savedEmail;
  settingsSaveBtn.addEventListener('click', () => {
    const newName = inputs[0]?.value.trim() || 'Student';
    const newEmail = inputs[1]?.value.trim() || 'student@example.com';
    localStorage.setItem('aiMentorName', newName);
    localStorage.setItem('aiMentorUser', newEmail);
    document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = newName);
    document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = newEmail);
    document.querySelectorAll('[data-user-initial]').forEach(el => el.textContent = newName.charAt(0).toUpperCase());
    let success = document.querySelector('.settings-success');
    if (!success) {
      success = document.createElement('div');
      success.className = 'settings-success';
      settingsSaveBtn.parentElement.appendChild(success);
    }
    success.innerHTML = '<strong>U ruajt:</strong> të dhënat e profilit u përditësuan me sukses.';
  });
}
