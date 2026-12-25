const projects = {
  aegis: {
    name: "AEGIS SOC-X",
    description: "A security operations workbench that turns incoming alerts into evidence for analyst review. A custom Transformer and retrieval-assisted interface help analysts investigate incidents and validate response decisions.",
    skills: "Language model training, alert correlation, incident triage, MITRE ATT&CK mapping",
    tools: "PyTorch, FastAPI, React, PostgreSQL, Docker",
    repo: "amal-antony-alex/Autonomous-SOC-Agent"
  },
  nexsentra: {
    name: "NexSentra",
    description: "A self-hosted security operations platform for alert ingestion, incident investigation, threat intelligence, and human-approved response workflows with audit trails.",
    skills: "Security event management, incident response, threat intelligence, workflow governance",
    tools: "React, Python, FastAPI, PostgreSQL, Docker",
    repo: "amal-antony-alex/NexSentra"
  },
  resume: {
    name: "AI Resume Analyzer",
    description: "An interactive application that compares a PDF résumé with a job description and shows matching skills, gaps, and a relevance score.",
    skills: "Natural language processing, skill extraction, similarity scoring, model inference",
    tools: "Streamlit, TF-IDF, cosine similarity, Plotly",
    repo: "amal-antony-alex/AI-Resume-Analyzer"
  },
  ics: {
    name: "ICS-RedSim",
    description: "A virtual tank-control system for studying industrial network traffic. Its process displays, packet captures, and security alerts let the team compare observed events with changes in the simulated plant.",
    skills: "Industrial process modeling, OT monitoring, packet analysis, detection validation",
    tools: "OpenPLC, FUXA, Modbus/TCP, Wireshark, Wazuh, Suricata",
    repo: "OmmAshutosh/ICS-RedSim-SCADA-ICS-Attack-Simulation-Framework"
  },
  plant: {
    name: "Manufacturing Plant Network Design",
    description: "A simulated enterprise network connecting production, quality control, logistics, and administration. Departmental segments and a separate public-services zone control how traffic moves through the plant.",
    skills: "Network segmentation, routing, access control, redundancy, network monitoring",
    tools: "Cisco Packet Tracer, VLANs, ACLs, STP, SNMP, Syslog",
    repo: "amal-antony-alex/Manufacturing-Plant-Network"
  },
  passwords: {
    name: "Password Manager",
    description: "A desktop vault for generating and managing credentials. The application encrypts locally stored entries and verifies the master password before opening the vault.",
    skills: "Credential management, encryption, authentication, desktop UI development",
    tools: "Java, JavaFX, SQLite, AES, SHA-256",
    repo: "amal-antony-alex/Password-Manager"
  }
};

const section = document.querySelector("#pathways");
const dialog = document.querySelector("#project-detail");

dialog.querySelector(".dialog-actions button").addEventListener("click", () => dialog.close());

const track = section.querySelector("#cards");
const controls = section.querySelector(".gallery-controls");
const [previous, next] = controls.querySelectorAll("button");

function updateControls() {
  previous.disabled = track.scrollLeft <= 1;
  const finalGroup = track.querySelector(".card:nth-last-child(3)");
  next.disabled = finalGroup.getBoundingClientRect().left <= track.getBoundingClientRect().left + 2 ||
    track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
}

controls.addEventListener("click", event => {
  const button = event.target.closest("button[data-direction]");
  if (!button) return;
  const step = track.clientWidth + parseFloat(getComputedStyle(track).columnGap);
  track.scrollBy({
    left: Number(button.dataset.direction) * step,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
  });
});
track.addEventListener("scroll", updateControls, { passive: true });
new ResizeObserver(updateControls).observe(track);
updateControls();

section.addEventListener("click", event => {
  const button = event.target.closest("button[data-project]");
  if (!button) return;
  const project = projects[button.dataset.project];
  dialog.querySelector("#project-name").textContent = project.name;
  dialog.querySelector("#project-description").textContent = project.description;
  dialog.querySelector("#project-skills").textContent = project.skills;
  dialog.querySelector("#project-tools").textContent = project.tools;
  dialog.querySelector("#project-repo").href = "https://github.com/" + project.repo;
  dialog.showModal();
});

dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
