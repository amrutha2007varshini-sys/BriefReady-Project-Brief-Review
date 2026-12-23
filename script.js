"use strict";

// ============================================
// BRIEFREADY - COMPLETE PROJECT APPLICATION
// ============================================

// 1. GET HTML ELEMENTS

const projectNameInput = document.getElementById("projectName");
const requestInput = document.getElementById("projectRequest");
const results = document.getElementById("results");
const analysisList = document.getElementById("analysisList");
const vagueWordsArea = document.getElementById("vagueWords");
const priorityList = document.getElementById("priorityList");
const generatedBrief = document.getElementById("generatedBrief");
const checklistArea = document.getElementById("checklist");
const questionsArea = document.getElementById("questionsList");

const STORAGE_KEY = "briefready_complete_projects_v1";

// 2. REQUIREMENT CATEGORIES

const categories = [
    {
        name: "Project Goal",
        priority: "High",
        patterns: [
            "website", "application", "app", "system",
            "platform", "project", "build", "create",
            "develop", "purpose", "business"
        ]
    },
    {
        name: "Deliverables / Pages",
        priority: "High",
        patterns: [
            "page", "pages", "dashboard", "homepage",
            "home page", "contact page", "menu page",
            "login page", "report", "screen", "module",
            "website sections"
        ]
    },
    {
        name: "Features",
        priority: "High",
        patterns: [
            "feature", "features", "login", "register",
            "payment", "order", "search", "booking",
            "notification", "cart", "upload", "download",
            "tracking", "chat", "filter"
        ]
    },
    {
        name: "Content and Materials",
        priority: "Medium",
        patterns: [
            "logo", "image", "images", "content", "text",
            "video", "photos", "provide", "materials",
            "pictures", "documents"
        ]
    },
    {
        name: "Deadline",
        priority: "High",
        patterns: [
            "deadline", "within", "days", "weeks",
            "months", "asap", "tomorrow", "date",
            "urgent", "delivery date", "complete by"
        ]
    },
    {
        name: "Responsibilities",
        priority: "Medium",
        patterns: [
            "client will", "developer will", "i will",
            "we will", "responsible", "provide",
            "team will", "designer will"
        ]
    },
    {
        name: "Budget and Technical Constraints",
        priority: "High",
        patterns: [
            "budget", "price", "cost", "rupees",
            "hosting", "domain", "technology",
            "mobile", "android", "ios", "database",
            "framework", "server"
        ]
    },
    {
        name: "Completion and Acceptance",
        priority: "Medium",
        patterns: [
            "approved", "testing", "revision", "revisions",
            "complete", "finished", "satisfied",
            "delivery", "acceptance", "final version"
        ]
    }
];

// 3. VAGUE WORDS

const vagueTerms = [
    "modern",
    "simple",
    "beautiful",
    "attractive",
    "user friendly",
    "user-friendly",
    "professional",
    "fast",
    "easy",
    "asap",
    "soon",
    "high quality",
    "good design",
    "affordable",
    "creative",
    "responsive"
];

// 4. APPLICATION DATA

let currentAnalysis = [];
let currentQuestions = [];
let checklistState = [];
let savedProjects = [];
let activeProjectId = null;

// 5. HELPER FUNCTIONS

function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsPattern(text, pattern) {
    const expression = new RegExp(
        "(^|[^a-z0-9])" +
        escapeRegExp(pattern) +
        "([^a-z0-9]|$)",
        "i"
    );

    return expression.test(text);
}

function getSentences(text) {
    return text
        .split(/(?<=[.!?])\s+|\n+/)
        .map(sentence => sentence.trim())
        .filter(Boolean);
}

function findEvidence(category, text) {
    const sentences = getSentences(text);

    return sentences.filter(sentence =>
        category.patterns.some(pattern =>
            containsPattern(sentence, pattern)
        )
    );
}

function getStatusFromEvidence(evidence) {
    if (evidence.length === 0) {
        return "Missing";
    }

    const uncertainWords = [
        "maybe",
        "possibly",
        "not sure",
        "might",
        "perhaps",
        "probably",
        "around",
        "approximately",
        "asap",
        "soon",
        "to decide",
        "not decided",
        "not confirmed",
        "if possible"
    ];

    const isUnclear = evidence.some(sentence =>
        uncertainWords.some(word =>
            sentence.toLowerCase().includes(word)
        )
    );

    return isUnclear ? "Unclear" : "Confirmed";
}

function createInitialAnalysis(text) {
    return categories.map(category => {
        const evidence = findEvidence(category, text);

        return {
            name: category.name,
            priority: category.priority,
            status: getStatusFromEvidence(evidence),
            details: evidence.join(" "),
            evidence: evidence
        };
    });
}

function getStatusClass(status) {
    return status.toLowerCase() + "-label";
}

// 6. CALCULATE COMPLETENESS SCORE

function calculateScore() {
    let points = 0;

    currentAnalysis.forEach(item => {
        if (item.status === "Confirmed") {
            points += 1;
        } else if (item.status === "Unclear") {
            points += 0.5;
        }
    });

    const score = Math.round(
        (points / categories.length) * 100
    );

    return score;
}

function updateScoreAndCounts() {
    const confirmed = currentAnalysis.filter(
        item => item.status === "Confirmed"
    ).length;

    const unclear = currentAnalysis.filter(
        item => item.status === "Unclear"
    ).length;

    const missing = currentAnalysis.filter(
        item => item.status === "Missing"
    ).length;

    const score = calculateScore();

    document.getElementById("confirmedCount").textContent =
        confirmed;

    document.getElementById("unclearCount").textContent =
        unclear;

    document.getElementById("missingCount").textContent =
        missing;

    document.getElementById("scoreNumber").textContent =
        score + "%";

    document.getElementById("scoreBar").style.width =
        score + "%";

    const scoreText = document.getElementById("scoreText");

    if (score >= 75) {
        scoreText.textContent =
            "Good progress! Most requirement categories are confirmed.";
    } else if (score >= 40) {
        scoreText.textContent =
            "Some important project details still need clarification.";
    } else {
        scoreText.textContent =
            "More information is needed before starting development.";
    }
}

// 7. DISPLAY EDITABLE REQUIREMENTS

function displayAnalysis() {
    analysisList.innerHTML = "";

    currentAnalysis.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "requirement-card";

        const top = document.createElement("div");
        top.className = "requirement-top";

        const heading = document.createElement("h4");
        heading.textContent = item.name;

        const statusSelect = document.createElement("select");

        ["Confirmed", "Unclear", "Missing"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;

            if (item.status === status) {
                option.selected = true;
            }

            statusSelect.appendChild(option);
        });

        const detailInput = document.createElement("textarea");
        detailInput.value = item.details;
        detailInput.placeholder =
            "Enter or edit the requirement details here...";

        const evidenceText = document.createElement("p");
        evidenceText.className = "evidence";

        evidenceText.textContent = item.evidence.length
            ? "Original evidence: " + item.evidence.join(" | ")
            : "No supporting wording found in the original request. Add confirmed information after checking with the client.";

        const editNote = document.createElement("p");
        editNote.className = "evidence";
        editNote.textContent =
            "You can edit this information and change its status.";

        statusSelect.addEventListener("change", () => {
            currentAnalysis[index].status = statusSelect.value;

            refreshAfterRequirementEdit();
        });

        detailInput.addEventListener("input", () => {
            currentAnalysis[index].details = detailInput.value;

            refreshAfterRequirementEdit();
        });

        top.appendChild(heading);
        top.appendChild(statusSelect);

        card.appendChild(top);
        card.appendChild(evidenceText);
        card.appendChild(detailInput);
        card.appendChild(editNote);

        analysisList.appendChild(card);
    });
}

// 8. VAGUE WORD DETECTION

function displayVagueWords(text) {
    vagueWordsArea.innerHTML = "";

    const lower = text.toLowerCase();

    const found = vagueTerms.filter(term =>
        lower.includes(term)
    );

    if (found.length === 0) {
        vagueWordsArea.textContent =
            "No common vague words detected.";
        return;
    }

    found.forEach(term => {
        const tag = document.createElement("span");

        tag.className = "vague-tag";
        tag.textContent = term;

        vagueWordsArea.appendChild(tag);
    });
}

// 9. SMART PRIORITY DETECTION

function displayPriorities() {
    priorityList.innerHTML = "";

    const pending = currentAnalysis
        .filter(item => item.status !== "Confirmed")
        .sort((a, b) => {
            const order = {
                High: 1,
                Medium: 2
            };

            return order[a.priority] - order[b.priority];
        });

    if (pending.length === 0) {
        priorityList.textContent =
            "All requirement categories are currently marked as confirmed.";
        return;
    }

    pending.forEach(item => {
        const div = document.createElement("div");

        div.className = "priority-item " +
            (item.priority === "High"
                ? "priority-high"
                : "priority-medium");

        const heading = document.createElement("strong");

        heading.textContent =
            item.priority + " Priority: " + item.name;

        const description = document.createElement("p");

        description.textContent =
            item.status === "Missing"
                ? "This information is missing. Ask the client before development."
                : "This information is unclear. Confirm the exact details with the client.";

        div.appendChild(heading);
        div.appendChild(description);

        priorityList.appendChild(div);
    });
}

// 10. GENERATE PROJECT BRIEF

function generateBrief() {
    const name =
        projectNameInput.value.trim() || "Untitled Project";

    let brief = "";

    brief += "BRIEFREADY - PROJECT BRIEF\n";
    brief += "================================\n\n";

    brief += "Project Name: " + name + "\n";
    brief += "Prepared Date: " +
        new Date().toLocaleDateString() + "\n\n";

    brief += "1. PROJECT REQUIREMENTS\n";
    brief += "--------------------------------\n";

    currentAnalysis.forEach(item => {
        brief += "\n" + item.name + "\n";

        brief += "Status: " + item.status + "\n";

        brief += "Details: " +
            (item.details.trim() || "To be confirmed") +
            "\n";
    });

    brief += "\n2. PENDING INFORMATION\n";
    brief += "--------------------------------\n";

    const pending = currentAnalysis.filter(
        item => item.status !== "Confirmed"
    );

    if (pending.length === 0) {
        brief += "No pending requirement categories.\n";
    } else {
        pending.forEach(item => {
            brief += "- " + item.name +
                ": " + item.status + "\n";
        });
    }

    brief += "\n3. NEXT STEPS\n";
    brief += "--------------------------------\n";

    brief += "1. Review the requirements with the client.\n";
    brief += "2. Confirm unclear and missing information.\n";
    brief += "3. Agree on the final project scope.\n";
    brief += "4. Begin development after approval.\n";

    generatedBrief.value = brief;
}

// 11. PROJECT CHECKLIST

function displayChecklist() {
    checklistArea.innerHTML = "";

    currentAnalysis.forEach((item, index) => {
        const label = document.createElement("label");

        label.className = "check-item";

        if (checklistState[index]) {
            label.classList.add("done");
        }

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = Boolean(checklistState[index]);

        const span = document.createElement("span");

        span.textContent =
            "Review " + item.name + " (" + item.status + ")";

        checkbox.addEventListener("change", () => {
            checklistState[index] = checkbox.checked;

            label.classList.toggle("done", checkbox.checked);
        });

        label.appendChild(checkbox);
        label.appendChild(span);

        checklistArea.appendChild(label);
    });
}

// 12. CLIENT QUESTIONS

function getQuestion(item) {
    const questions = {
        "Project Goal":
            "What is the main purpose of this project?",

        "Deliverables / Pages":
            "Which exact pages, screens or deliverables are required?",

        "Features":
            "What specific features and functions should the project include?",

        "Content and Materials":
            "Who will provide the text, images, logo and other materials?",

        "Deadline":
            "What is the exact project delivery date?",

        "Responsibilities":
            "Who is responsible for providing materials, approvals and completing each task?",

        "Budget and Technical Constraints":
            "What is the project budget, preferred technology and any technical limitations?",

        "Completion and Acceptance":
            "What conditions must be met for the project to be considered complete and approved?"
    };

    return questions[item.name];
}

function displayQuestions() {
    questionsArea.innerHTML = "";

    currentQuestions = currentAnalysis
        .filter(item => item.status !== "Confirmed")
        .sort((a, b) => {
            const order = {
                High: 1,
                Medium: 2
            };

            return order[a.priority] - order[b.priority];
        })
        .map(item => getQuestion(item));

    if (currentQuestions.length === 0) {
        questionsArea.textContent =
            "No additional questions suggested. All categories are marked confirmed.";
        return;
    }

    currentQuestions.forEach((question, index) => {
        const div = document.createElement("div");

        div.className = "question-item";

        const number = document.createElement("strong");

        number.textContent = (index + 1) + ". ";

        div.appendChild(number);
        div.appendChild(document.createTextNode(question));

        questionsArea.appendChild(div);
    });
}

// 13. REFRESH AFTER REQUIREMENT EDITING

function refreshAfterRequirementEdit() {
    updateScoreAndCounts();
    displayPriorities();
    displayQuestions();
    displayChecklist();

    // Keep generated brief in sync with edited requirements.
    generateBrief();
}

// 14. MAIN ANALYSIS FUNCTION

function updateResults(text) {
    currentAnalysis = createInitialAnalysis(text);

    checklistState = currentAnalysis.map(() => false);

    document.getElementById("originalRequest").textContent =
        text;

    displayAnalysis();
    displayVagueWords(text);
    updateScoreAndCounts();
    displayPriorities();
    displayChecklist();
    displayQuestions();
    generateBrief();

    results.style.display = "block";
}

// 15. ANALYSE BUTTON

document.getElementById("analyseBtn")
    .addEventListener("click", () => {

        const text = requestInput.value.trim();

        if (!text) {
            alert("Please enter the client's project request.");
            requestInput.focus();
            return;
        }

        activeProjectId = null;

        updateResults(text);

        results.scrollIntoView({
            behavior: "smooth"
        });
    });

// 16. CLEAR BUTTON

document.getElementById("clearBtn")
    .addEventListener("click", () => {

        const confirmed = confirm(
            "Clear the current request and analysis? Saved projects will not be deleted."
        );

        if (!confirmed) return;

        requestInput.value = "";
        projectNameInput.value = "";
        generatedBrief.value = "";

        currentAnalysis = [];
        currentQuestions = [];
        checklistState = [];
        activeProjectId = null;

        results.style.display = "none";
    });

// 17. COPY TEXT HELPER

async function copyText(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const temporary = document.createElement("textarea");

            temporary.value = text;
            temporary.style.position = "fixed";
            temporary.style.opacity = "0";

            document.body.appendChild(temporary);

            temporary.select();

            const copied = document.execCommand("copy");

            temporary.remove();

            if (!copied) {
                throw new Error("Copy command failed");
            }
        }

        alert("Copied successfully!");

    } catch (error) {
        alert("Copying failed. Please select and copy the text manually.");
        console.error(error);
    }
}

// 18. COPY BRIEF

document.getElementById("copyBriefBtn")
    .addEventListener("click", () => {

        const brief = generatedBrief.value.trim();

        if (!brief) {
            alert("There is no project brief to copy.");
            return;
        }

        copyText(brief);
    });

// 19. COPY CLIENT QUESTIONS

document.getElementById("copyQuestionsBtn")
    .addEventListener("click", () => {

        if (currentQuestions.length === 0) {
            alert("There are no questions to copy.");
            return;
        }

        const text = currentQuestions
            .map((question, index) =>
                (index + 1) + ". " + question
            )
            .join("\n");

        copyText(text);
    });

// 20. PDF EXPORT

document.getElementById("exportPdfBtn")
    .addEventListener("click", () => {

        if (!generatedBrief.value.trim()) {
            alert("Please generate a project brief first.");
            return;
        }

        document.body.classList.add("print-brief");

        window.print();
    });

window.addEventListener("afterprint", () => {
    document.body.classList.remove("print-brief");
});

// 21. SAVE PROJECTS IN BROWSER STORAGE

function storeProjects() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(savedProjects)
        );

        return true;

    } catch (error) {
        alert("Could not save the project. Browser storage may be unavailable.");
        console.error(error);

        return false;
    }
}

function loadSavedProjects() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        savedProjects = stored ? JSON.parse(stored) : [];

        if (!Array.isArray(savedProjects)) {
            savedProjects = [];
        }

    } catch (error) {
        savedProjects = [];
        console.error("Could not load saved projects:", error);
    }

    displaySavedProjects();
}

// 22. SAVE OR UPDAT