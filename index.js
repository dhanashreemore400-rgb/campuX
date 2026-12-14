// ===================================
// CAMPux - SMART CAMPUS PLATFORM
// ===================================

const roleSelect = document.getElementById("role");
const navigation = document.getElementById("navigation");
const content = document.getElementById("content");
const pageTitle = document.getElementById("page-title");
const userRole = document.getElementById("user-role");

// Temporary data for this browser session
const notes = [];
const reports = [];
const notices = [];
const events = [];
const questions = [];

// ROLE BASED MENUS
const menus = {
  student: [
    "Dashboard",
    "Q&A",
    "Reporter",
    "Viewer",
    "FindIt",
    "Study Hub",
    "My Submissions",
  ],

  teacher: [
    "Dashboard",
    "Q&A",
    "Reporter",
    "Viewer",
    "Upload Notes",
    "Publish Notices",
    "Create Events",
    "Review Reports",
  ],

  admin: [
    "Dashboard",
    "Manage Users",
    "Manage Notices",
    "Manage Events",
    "Manage Reports",
    "Study Hub",
    "Q&A",
  ],
};

// ===================================
// PAGE ROUTING
// ===================================

// Map menu labels to HTML page fragments under "pages/"
const pageFiles = {
  Dashboard: "pages/dashboard.html",
  "Q&A": "pages/qa.html",
  Reporter: "pages/reporter.html",
  Viewer: "pages/viewer.html",
  FindIt: "pages/findit.html",
  "Study Hub": "pages/study-hub.html",
  "My Submissions": "pages/my-submissions.html",
  "Upload Notes": "pages/upload-notes.html",
  "Publish Notices": "pages/publish-notices.html",
  "Create Events": "pages/create-events.html",
  "Review Reports": "pages/review-reports.html",
  "Manage Reports": "pages/review-reports.html",
  "Manage Notices": "pages/manage-notices.html",
  "Manage Events": "pages/manage-events.html",
  "Manage Users": "pages/manage-users.html",
};

const pageInit = {
  Dashboard: () => renderNotices("dashboard-notices"),
  "Q&A": () => renderQuestions(),
  Viewer: () => renderNotices("viewer-notices"),
  FindIt: () => renderFindIt(),
  "Study Hub": () => renderNotes("notes-list"),
  "My Submissions": () => renderReports("my-reports"),
  "Review Reports": () => renderReports("review-reports", true),
  "Manage Reports": () => renderReports("review-reports", true),
  "Manage Notices": () => renderNotices("admin-notices"),
  "Manage Events": () => renderEvents("admin-events"),
};

// ===================================
// NAVIGATION
// ===================================

function renderMenu() {
  const role = roleSelect.value;

  userRole.textContent = role.charAt(0).toUpperCase() + role.slice(1);

  navigation.innerHTML = "";

  menus[role].forEach((item) => {
    const link = document.createElement("a");
    link.textContent = item;
    link.href = "#";

    link.addEventListener("click", function (event) {
      event.preventDefault();

      document
        .querySelectorAll("nav a")
        .forEach((a) => a.classList.remove("active"));

      link.classList.add("active");
      showPage(item);
    });

    navigation.appendChild(link);
  });

  const firstLink = navigation.querySelector("a");
  if (firstLink) firstLink.classList.add("active");

  showPage("Dashboard");
}

// ===================================
// PAGE LOADING
// ===================================

async function showPage(page) {
  pageTitle.textContent = page;

  const file = pageFiles[page];

  // Unknown page → "coming soon" fallback (no HTML string)
  if (!file) {
    content.innerHTML = "";
    const heading = document.createElement("h2");
    heading.textContent = page;
    const desc = document.createElement("p");
    desc.className = "page-description";
    desc.textContent = "This feature is coming soon.";
    content.append(heading, desc);
    return;
  }

  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error("Failed to load " + file);

    content.innerHTML = await response.text();

    const init = pageInit[page];
    if (init) init();
  } catch (error) {
    content.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "Could not load page: " + file;
    content.appendChild(empty);
    console.error(error);
  }
}

// ===================================
// UPLOAD STUDY MATERIALS
// ===================================

function uploadNotes() {
  const title = document.getElementById("noteTitle").value.trim();
  const subject = document.getElementById("noteSubject").value;
  const semester = document.getElementById("noteSemester").value;
  const type = document.getElementById("noteType").value;
  const file = document.getElementById("noteFile").files[0];
  const message = document.getElementById("uploadMessage");

  if (!title || !file) {
    message.textContent = "Please enter title and select a PDF.";
    return;
  }

  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    message.textContent = "Only PDF files are allowed.";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    message.textContent = "PDF must be smaller than 10 MB.";
    return;
  }

  const fileURL = URL.createObjectURL(file);

  notes.push({
    title,
    subject,
    semester,
    type,
    fileURL,
    fileName: file.name,
  });

  message.textContent =
    "Material added successfully! Students can view it in Study Hub.";

  document.getElementById("noteTitle").value = "";
  document.getElementById("noteFile").value = "";
}

// ===================================
// DISPLAY NOTES
// ===================================

function renderNotes(containerId) {
  const list = document.getElementById(containerId);
  if (!list) return;

  list.innerHTML = "";

  if (notes.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No study materials uploaded yet.";
    list.appendChild(empty);
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = "📄 " + note.title;

    const details = document.createElement("p");
    details.textContent =
      note.subject + " | " + note.semester + " | " + note.type;

    const download = document.createElement("a");
    download.className = "secondary-button";
    download.href = note.fileURL;
    download.download = note.fileName;
    download.textContent = "Download PDF";

    card.append(heading, details, download);
    list.appendChild(card);
  });
}

// ===================================
// REPORT SUBMISSION
// ===================================

function submitReport() {
  const type = document.getElementById("reportType").value;
  const title = document.getElementById("reportTitle").value.trim();
  const description = document.getElementById("reportDescription").value.trim();
  const message = document.getElementById("reportMessage");

  if (!title || !description) {
    message.textContent = "Please fill all report details.";
    return;
  }

  reports.push({ type, title, description, status: "Pending" });

  message.textContent = "Report submitted successfully!";

  document.getElementById("reportTitle").value = "";
  document.getElementById("reportDescription").value = "";
}

// ===================================
// DISPLAY REPORTS
// ===================================

function renderReports(containerId, showAll = false) {
  const list = document.getElementById(containerId);
  if (!list) return;

  list.innerHTML = "";

  if (reports.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No reports submitted yet.";
    list.appendChild(empty);
    return;
  }

  reports.forEach((report) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = report.title;

    const details = document.createElement("p");
    details.textContent = report.type + " | Status: " + report.status;

    const description = document.createElement("p");
    description.textContent = report.description;

    card.append(heading, details, description);

    if (showAll) {
      const approve = document.createElement("button");
      approve.className = "action-button";
      approve.textContent = "Approve";
      approve.onclick = function () {
        report.status = "Approved";
        renderReports(containerId, true);
      };

      const reject = document.createElement("button");
      reject.className = "secondary-button";
      reject.textContent = "Reject";
      reject.onclick = function () {
        report.status = "Rejected";
        renderReports(containerId, true);
      };

      card.append(approve, reject);
    }

    list.appendChild(card);
  });
}

// ===================================
// FINDIT
// ===================================

function renderFindIt() {
  const list = document.getElementById("findit-list");
  if (!list) return;

  list.innerHTML = "";

  const foundReports = reports.filter(
    (report) => report.type === "Lost Item" || report.type === "Found Item",
  );

  if (foundReports.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No lost or found items reported yet.";
    list.appendChild(empty);
    return;
  }

  foundReports.forEach((report) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = report.title;

    const description = document.createElement("p");
    description.textContent = report.type + " - " + report.description;

    card.append(heading, description);
    list.appendChild(card);
  });
}

// ===================================
// PUBLISH NOTICES
// ===================================

function publishNotice() {
  const title = document.getElementById("noticeTitle").value.trim();
  const details = document.getElementById("noticeDetails").value.trim();
  const message = document.getElementById("noticeMessage");

  if (!title || !details) {
    message.textContent = "Please fill all notice details.";
    return;
  }

  notices.push({ title, details });
  message.textContent = "Notice published successfully!";

  document.getElementById("noticeTitle").value = "";
  document.getElementById("noticeDetails").value = "";
}

function renderNotices(containerId) {
  const list = document.getElementById(containerId);
  if (!list) return;

  list.innerHTML = "";

  if (notices.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No notices available.";
    list.appendChild(empty);
    return;
  }

  notices.forEach((notice) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = notice.title;

    const details = document.createElement("p");
    details.textContent = notice.details;

    card.append(heading, details);
    list.appendChild(card);
  });
}

// ===================================
// CREATE EVENTS
// ===================================

function createEvent() {
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const details = document.getElementById("eventDetails").value.trim();
  const message = document.getElementById("eventMessage");

  if (!name || !date || !details) {
    message.textContent = "Please complete all event details.";
    return;
  }

  events.push({ name, date, details });
  message.textContent = "Event created successfully!";

  document.getElementById("eventName").value = "";
  document.getElementById("eventDate").value = "";
  document.getElementById("eventDetails").value = "";
}

function renderEvents(containerId) {
  const list = document.getElementById(containerId);
  if (!list) return;

  list.innerHTML = "";

  if (events.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No events available.";
    list.appendChild(empty);
    return;
  }

  events.forEach((event) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const heading = document.createElement("h3");
    heading.textContent = event.name;

    const date = document.createElement("p");
    date.textContent = "Date: " + event.date;

    const details = document.createElement("p");
    details.textContent = event.details;

    card.append(heading, date, details);
    list.appendChild(card);
  });
}

// ===================================
// Q&A (Quora-style)
// ===================================

function currentUser() {
  return userRole.textContent; // "Student", "Teacher", or "Admin"
}

function formatTime(date) {
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function postQuestion() {
  const title = document.getElementById("questionTitle").value.trim();
  const body = document.getElementById("questionBody").value.trim();
  const message = document.getElementById("questionMessage");

  if (!title || !body) {
    message.textContent = "Please fill in both title and details.";
    return;
  }

  questions.unshift({
    id: Date.now(),
    title: title,
    body: body,
    author: currentUser(),
    timestamp: new Date(),
    answers: [],
  });

  message.textContent = "Question posted successfully!";
  document.getElementById("questionTitle").value = "";
  document.getElementById("questionBody").value = "";

  renderQuestions();
}

function postAnswer(questionId) {
  const input = document.getElementById(`answer-input-${questionId}`);
  if (!input) return;

  const body = input.value.trim();
  if (!body) return;

  const question = questions.find((q) => q.id === questionId);
  if (!question) return;

  question.answers.push({
    body: body,
    author: currentUser(),
    timestamp: new Date(),
  });

  renderQuestions();
}

function renderQuestions() {
  const list = document.getElementById("questions-list");
  if (!list) return;

  list.innerHTML = "";

  if (questions.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-message";
    empty.textContent = "No questions yet. Be the first to ask!";
    list.appendChild(empty);
    return;
  }

  questions.forEach((q) => {
    const card = document.createElement("div");
    card.className = "note-card";

    // Question title
    const heading = document.createElement("h3");
    heading.textContent = q.title;

    // "Asked by …" metadata
    const meta = document.createElement("p");
    meta.className = "qa-meta";
    meta.textContent = `Asked by ${q.author} · ${formatTime(q.timestamp)}`;

    // Question body
    const body = document.createElement("p");
    body.className = "qa-body";
    body.textContent = q.body;

    card.append(heading, meta, body);

    // Answers header
    const answersHeader = document.createElement("h4");
    answersHeader.className = "qa-answers-header";
    answersHeader.textContent =
      q.answers.length === 0
        ? "No answers yet"
        : `${q.answers.length} Answer${q.answers.length === 1 ? "" : "s"}`;
    card.appendChild(answersHeader);

    // Render each answer
    q.answers.forEach((a) => {
      const answerDiv = document.createElement("div");
      answerDiv.className = "qa-answer";

      const answerBody = document.createElement("p");
      answerBody.textContent = a.body;

      const answerMeta = document.createElement("p");
      answerMeta.className = "qa-answer-meta";
      answerMeta.textContent = `— ${a.author} · ${formatTime(a.timestamp)}`;

      answerDiv.append(answerBody, answerMeta);
      card.appendChild(answerDiv);
    });

    // Answer form
    const answerInput = document.createElement("textarea");
    answerInput.className = "qa-answer-input";
    answerInput.id = `answer-input-${q.id}`;
    answerInput.placeholder = "Write your answer...";

    const answerBtn = document.createElement("button");
    answerBtn.className = "action-button";
    answerBtn.textContent = "Post Answer";
    answerBtn.style.marginTop = "8px";
    answerBtn.onclick = () => postAnswer(q.id);

    card.append(answerInput, answerBtn);
    list.appendChild(card);
  });
}

// ===================================
// ROLE CHANGE
// ===================================

roleSelect.addEventListener("change", renderMenu);

// START APPLICATION
renderMenu();
