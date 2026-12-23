import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  LayoutDashboard,
  FileText,
  ListTodo,
  CalendarDays,
  Archive,
  Search,
  Plus,
  ArrowLeft,
  Menu,
  X,
  UploadCloud,
  Check,
  Clock3,
  Circle,
  CheckCircle2,
  Trash2,
  Sparkles,
  ChevronRight,
  AlertCircle,
  BrainCircuit,
  Users,
  ClipboardList,
  GraduationCap,
  BriefcaseBusiness,
  MessageSquare,
  Send,
  Bot,
  UserRound,
  PlusCircle,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { createWorker } from "tesseract.js";
import "./Workspace.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const AI_WORKER_URL =
  "https://noticelens-ai.mridulpanwar2101.workers.dev";

type Page = "dashboard" | "notices" | "tasks" | "calendar" | "archive" | "assistant";

type EvidenceItem = {
  evidence: string;
  page?: number | null;
  uncertainty?: string | null;
};

type Deadline = EvidenceItem & {
  title: string;
  date: string | null;
  time: string | null;
};

type EventItem = EvidenceItem & {
  title: string;
  date: string | null;
  time: string | null;
  location: string | null;
};

type ExtractedTask = EvidenceItem & {
  title: string;
  detail: string;
  deadline: string | null;
};

type Requirement = EvidenceItem & {
  title: string;
  detail: string;
};

type Eligibility = EvidenceItem & {
  group: string;
  detail: string;
};

type Uncertainty = {
  issue: string;
  evidence: string | null;
};

type NoticeAnalysis = {
  summary: string;
  audience: string[];
  deadlines: Deadline[];
  events: EventItem[];
  tasks: ExtractedTask[];
  requirements: Requirement[];
  eligibility: Eligibility[];
  uncertainties: Uncertainty[];
};

type BusinessParty = EvidenceItem & {
  name: string;
  role: string;
};

type FinancialTerm = EvidenceItem & {
  type: string;
  amount: string;
  currency: string;
  details: string;
};

type BusinessDate = EvidenceItem & {
  title: string;
  date: string | null;
  time: string | null;
};

type BusinessObligation = EvidenceItem & {
  party: string;
  obligation: string;
  deadline: string | null;
};

type BusinessActionItem = EvidenceItem & {
  title: string;
  owner: string;
  deadline: string | null;
  priority: string;
};

type BusinessRisk = EvidenceItem & {
  issue: string;
  explanation: string;
};

type BusinessAnalysis = {
  documentType: string;
  summary: string;
  parties: BusinessParty[];
  financialTerms: FinancialTerm[];
  dates: BusinessDate[];
  obligations: BusinessObligation[];
  actionItems: BusinessActionItem[];
  risks: BusinessRisk[];
  uncertainties: Uncertainty[];
};

type WorkspaceMode = "education" | "business";
type WorkspaceAnalysis = NoticeAnalysis | BusinessAnalysis;

type Notice = {
  id: number;
  title: string;
  content: string;
  date: string;
  archived: boolean;
  analysis?: NoticeAnalysis;
  mode?: WorkspaceMode;
};

type Task = {
  id: number;
  title: string;
  detail: string;
  done: boolean;
  notice: string;
  noticeId?: number;
  mode?: WorkspaceMode;
};

type WorkspaceData = {
  notices: Notice[];
  tasks: Task[];
  mode?: WorkspaceMode;
};

type CalendarEntry = {
  id: string;
  title: string;
  kind: "deadline" | "event" | "task";
  startDate: string;
  endDate: string;
  time: string | null;
  location: string | null;
  noticeId: number;
  noticeTitle: string;
  evidence: string;
  page?: number | null;
  taskId?: number;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseCalendarDates(value: string | null | undefined): Date[] {
  if (!value) return [];

  const results: Date[] = [];
  const monthPattern =
    /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?[,]?\s+(\d{4})\b/gi;
  const monthNumbers: Record<string, number> = {
    jan: 0,
    january: 0,
    feb: 1,
    february: 1,
    mar: 2,
    march: 2,
    apr: 3,
    april: 3,
    may: 4,
    jun: 5,
    june: 5,
    jul: 6,
    july: 6,
    aug: 7,
    august: 7,
    sep: 8,
    sept: 8,
    september: 8,
    oct: 9,
    october: 9,
    nov: 10,
    november: 10,
    dec: 11,
    december: 11,
  };

  for (const match of value.matchAll(monthPattern)) {
    const month = monthNumbers[match[1].toLowerCase()];
    const day = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month, day);

    if (
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    ) {
      results.push(date);
    }
  }

  const isoPattern = /\b(\d{4})-(\d{2})-(\d{2})\b/g;

  for (const match of value.matchAll(isoPattern)) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);

    if (
      date.getFullYear() === year &&
      date.getMonth() === month &&
      date.getDate() === day
    ) {
      results.push(date);
    }
  }

  const unique = new Map<string, Date>();
  results.forEach((date) => unique.set(dateKey(date), date));

  return [...unique.values()].sort(
    (a, b) => a.getTime() - b.getTime(),
  );
}

function parseCalendarRange(value: string | null | undefined) {
  const dates = parseCalendarDates(value);
  if (dates.length === 0) return null;

  return {
    startDate: dateKey(dates[0]),
    endDate: dateKey(dates[dates.length - 1]),
  };
}

function formatCalendarDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getTaskDeadlineKey(task: Task): string | null {
  const match = task.detail.match(/Deadline:\s*([^·]+)/i);

  if (!match) return null;

  const dates = parseCalendarDates(match[1].trim());

  return dates.length > 0 ? dateKey(dates[0]) : null;
}

const DB_NAME = "NoticeLensDatabase";
const DB_VERSION = 1;
const STORE_NAME = "workspace";
const STORAGE_KEY = "main";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 8;
const MAX_AI_TEXT_LENGTH = 25000;

const navigation: {
  id: Page;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "notices", label: "Documents", icon: FileText },
  { id: "tasks", label: "My tasks", icon: ListTodo },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "assistant", label: "AI Assistant", icon: MessageSquare },
];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Your browser does not support IndexedDB."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Gives older tasks a noticeId when their title matches exactly one notice.
// Ambiguous matches are deliberately left untouched.
function migrateTaskRelationships(
  notices: Notice[],
  tasks: Task[],
): Task[] {
  return tasks.map((task) => {
    if (typeof task.noticeId === "number") {
      return task;
    }

    const matchingNotices = notices.filter(
      (notice) => notice.title === task.notice,
    );

    if (matchingNotices.length === 1) {
      return {
        ...task,
        noticeId: matchingNotices[0].id,
      };
    }

    return task;
  });
}

async function loadWorkspace(): Promise<WorkspaceData> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(STORAGE_KEY);

    request.onsuccess = () => {
      const result = request.result as WorkspaceData | undefined;

      const notices = Array.isArray(result?.notices)
        ? result.notices
        : [];

      const existingTasks = Array.isArray(result?.tasks)
        ? result.tasks
        : [];

      const migratedNotices = notices.map((notice) => ({
        ...notice,
        mode: notice.mode ?? "education",
      }));
      const migratedTasks = migrateTaskRelationships(
        migratedNotices,
        existingTasks,
      ).map((task) => ({
        ...task,
        mode: task.mode ?? "education",
      }));

      resolve({
        notices: migratedNotices,
        tasks: migratedTasks,
        mode: result?.mode ?? "education",
      });
    };

    request.onerror = () => reject(request.error);

    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

async function saveWorkspace(data: WorkspaceData): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);

    store.put(data, STORAGE_KEY);

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

async function extractImageText(
  file: File,
  updateStatus: (message: string) => void,
): Promise<string> {
  updateStatus("Preparing image recognition...");

  const worker = await createWorker("eng");

  try {
    updateStatus("Reading text from image...");

    const result = await worker.recognize(file);

    return result.data.text.trim();
  } finally {
    await worker.terminate();
  }
}

async function extractPdfText(
  file: File,
  updateStatus: (message: string) => void,
): Promise<string> {
  const fileData = new Uint8Array(await file.arrayBuffer());

  const pdf = await pdfjsLib.getDocument({
    data: fileData,
  }).promise;

  if (pdf.numPages > MAX_PDF_PAGES) {
    await pdf.cleanup();

    throw new Error(
      `This PDF has ${pdf.numPages} pages. Please use a PDF with ${MAX_PDF_PAGES} pages or fewer for now.`,
    );
  }

  const extractedPages: string[] = [];

  let ocrWorker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      updateStatus(`Reading PDF page ${pageNumber} of ${pdf.numPages}...`);

      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();

      const selectableText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .filter(Boolean)
        .join(" ")
        .trim();

      let pageText = selectableText;

      if (selectableText.length < 15) {
        updateStatus(`Recognising text on PDF page ${pageNumber}...`);

        if (!ocrWorker) {
          ocrWorker = await createWorker("eng");
        }

        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Could not prepare a canvas for PDF recognition.");
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await page.render({
          canvas,
          canvasContext: context,
          viewport,
        }).promise;

        const result = await ocrWorker.recognize(canvas);

        pageText = result.data.text.trim();

        canvas.width = 0;
        canvas.height = 0;
      }

      if (pageText) {
        extractedPages.push(
          `--- Page ${pageNumber} ---\n${pageText}`,
        );
      }
    }
  } finally {
    if (ocrWorker) {
      await ocrWorker.terminate();
    }

    await pdf.cleanup();
  }

  return extractedPages.join("\n\n").trim();
}

async function analyseNotice(
  text: string,
  mode: WorkspaceMode,
): Promise<WorkspaceAnalysis> {
  if (!text.trim()) {
    throw new Error("Please enter some document text first.");
  }

  if (text.length > MAX_AI_TEXT_LENGTH) {
    throw new Error(
      `This document is too long for the current AI limit of ${MAX_AI_TEXT_LENGTH.toLocaleString()} characters.`,
    );
  }

  let response: Response;

  try {
    response = await fetch(AI_WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, mode }),
    });
  } catch {
    throw new Error(
      "Could not connect to PRISM AI. Check your internet connection or Worker configuration.",
    );
  }

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.error || `AI request failed with status ${response.status}.`,
    );
  }

  const analysis = result.analysis;

  if (!analysis || typeof analysis.summary !== "string") {
    throw new Error("The AI returned an incomplete analysis.");
  }

  if (mode === "education") {
    if (
    !Array.isArray(analysis.audience) ||
    !Array.isArray(analysis.deadlines) ||
    !Array.isArray(analysis.events) ||
    !Array.isArray(analysis.tasks) ||
    !Array.isArray(analysis.requirements) ||
    !Array.isArray(analysis.eligibility) ||
    !Array.isArray(analysis.uncertainties)
    ) {
      throw new Error("The Education analysis is incomplete.");
    }

    return analysis as NoticeAnalysis;
  }

  if (
    typeof analysis.documentType !== "string" ||
    !Array.isArray(analysis.parties) ||
    !Array.isArray(analysis.financialTerms) ||
    !Array.isArray(analysis.dates) ||
    !Array.isArray(analysis.obligations) ||
    !Array.isArray(analysis.actionItems) ||
    !Array.isArray(analysis.risks) ||
    !Array.isArray(analysis.uncertainties)
  ) {
    throw new Error("The Business analysis is incomplete.");
  }

  return analysis as BusinessAnalysis;
}

function Evidence({
  text,
  page,
}: {
  text: string | null | undefined;
  page?: number | null;
}) {
  if (!text) return null;

  return (
    <div className="nl-ai-evidence">
      <span>
        SOURCE EVIDENCE
        {typeof page === "number" && page > 0
          ? ` · PAGE ${page}`
          : ""}
      </span>
      <p>“{text}”</p>
    </div>
  );
}

function AnalysisResults({
  analysis,
  selectedTasks,
  onToggleTask,
}: {
  analysis: WorkspaceAnalysis;
  selectedTasks: number[];
  onToggleTask: (index: number) => void;
}) {
  if ("documentType" in analysis) {
    return (
      <div className="nl-ai-results">
        <div className="nl-ai-results-heading">
          <div>
            <span className="nl-eyebrow">BUSINESS INTELLIGENCE</span>
            <h3>{analysis.documentType}</h3>
          </div>
          <span className="nl-ai-live-label">
            <Sparkles size={14} /> AI ANALYSIS
          </span>
        </div>

        <div className="nl-ai-summary">
          <strong>Summary</strong>
          <p>{analysis.summary}</p>
        </div>

        {analysis.parties.length > 0 && (
          <section className="nl-ai-section">
            <h4><Users size={16} /> Parties</h4>
            {analysis.parties.map((item, index) => (
              <article className="nl-ai-result-item" key={index}>
                <strong>{item.name}</strong>
                <p>{item.role}</p>
                <Evidence text={item.evidence} page={item.page} />
              </article>
            ))}
          </section>
        )}

        {analysis.actionItems.length > 0 && (
          <section className="nl-ai-section">
            <h4><ClipboardList size={16} /> Suggested action items</h4>
            {analysis.actionItems.map((item, index) => (
              <label className="nl-ai-select-task" key={index}>
                <input
                  type="checkbox"
                  checked={selectedTasks.includes(index)}
                  onChange={() => onToggleTask(index)}
                />
                <span className="nl-ai-task-copy">
                  <strong>{item.title}</strong>
                  {item.owner && <small>Owner: {item.owner}</small>}
                  {item.deadline && <small>Deadline: {item.deadline}</small>}
                  {item.priority && <small>Priority: {item.priority}</small>}
                  {item.uncertainty && (
                    <small className="nl-ai-warning">{item.uncertainty}</small>
                  )}
                  <Evidence text={item.evidence} page={item.page} />
                </span>
              </label>
            ))}
          </section>
        )}

        {analysis.financialTerms.length > 0 && (
          <section className="nl-ai-section">
            <h4>Financial terms</h4>
            {analysis.financialTerms.map((item, index) => (
              <article className="nl-ai-result-item" key={index}>
                <strong>{item.type}: {item.amount} {item.currency}</strong>
                <p>{item.details}</p>
                <Evidence text={item.evidence} page={item.page} />
              </article>
            ))}
          </section>
        )}

        {analysis.uncertainties.length > 0 && (
          <section className="nl-ai-section nl-ai-uncertainties">
            <h4><AlertCircle size={16} /> Needs your attention</h4>
            {analysis.uncertainties.map((item, index) => (
              <article className="nl-ai-result-item" key={index}>
                <strong>{item.issue}</strong>
                <Evidence text={item.evidence} />
              </article>
            ))}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="nl-ai-results">
      <div className="nl-ai-results-heading">
        <div>
          <span className="nl-eyebrow">NOTICE INTELLIGENCE</span>
          <h3>Analysis complete.</h3>
        </div>
        <span className="nl-ai-live-label">
          <Sparkles size={14} /> AI ANALYSIS
        </span>
      </div>

      <div className="nl-ai-summary">
        <strong>Summary</strong>
        <p>{analysis.summary}</p>
      </div>

      {analysis.audience.length > 0 && (
        <section className="nl-ai-section">
          <h4><Users size={16} /> Who this notice affects</h4>
          <div className="nl-ai-tags">
            {analysis.audience.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        </section>
      )}

      {analysis.deadlines.length > 0 && (
        <section className="nl-ai-section">
          <h4><Clock3 size={16} /> Deadlines</h4>

          {analysis.deadlines.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>
                {item.date || "Date not specified"}
                {item.time ? ` · ${item.time}` : ""}
              </p>
              {item.uncertainty && (
                <p className="nl-ai-warning">{item.uncertainty}</p>
              )}
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </section>
      )}

      {analysis.events.length > 0 && (
        <section className="nl-ai-section">
          <h4><CalendarDays size={16} /> Events</h4>

          {analysis.events.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>
                {item.date || "Date not specified"}
                {item.time ? ` · ${item.time}` : ""}
              </p>
              {item.location && <p>Location: {item.location}</p>}
              {item.uncertainty && (
                <p className="nl-ai-warning">{item.uncertainty}</p>
              )}
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </section>
      )}

      {analysis.tasks.length > 0 && (
        <section className="nl-ai-section">
          <h4><ClipboardList size={16} /> Suggested tasks</h4>
          <p className="nl-ai-section-description">
            Review these suggestions. Only selected tasks will be added when
            you save this notice.
          </p>

          {analysis.tasks.map((item, index) => (
            <label className="nl-ai-select-task" key={index}>
              <input
                type="checkbox"
                checked={selectedTasks.includes(index)}
                onChange={() => onToggleTask(index)}
              />
              <span className="nl-ai-task-copy">
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
                {item.deadline && (
                  <small>Deadline: {item.deadline}</small>
                )}
                {item.uncertainty && (
                  <small className="nl-ai-warning">{item.uncertainty}</small>
                )}
                <Evidence text={item.evidence} page={item.page} />
              </span>
            </label>
          ))}
        </section>
      )}

      {analysis.requirements.length > 0 && (
        <section className="nl-ai-section">
          <h4><CheckCircle2 size={16} /> Requirements</h4>

          {analysis.requirements.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </section>
      )}

      {analysis.eligibility.length > 0 && (
        <section className="nl-ai-section">
          <h4><Users size={16} /> Eligibility</h4>

          {analysis.eligibility.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.group}</strong>
              <p>{item.detail}</p>
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </section>
      )}

      {analysis.uncertainties.length > 0 && (
        <section className="nl-ai-section nl-ai-uncertainties">
          <h4><AlertCircle size={16} /> Needs your attention</h4>

          {analysis.uncertainties.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.issue}</strong>
              <Evidence text={item.evidence} />
            </article>
          ))}
        </section>
      )}

      <p className="nl-ai-disclaimer">
        AI-generated information can be incorrect. Always compare important
        dates, requirements and eligibility with the original notice.
      </p>
    </div>
  );
}

function SavedAnalysis({
  analysis,
}: {
  analysis: NoticeAnalysis;
}) {
  return (
    <details className="nl-saved-analysis">
      <summary>
        <Sparkles size={15} />
        View AI analysis
      </summary>

      <div className="nl-ai-summary">
        <strong>Summary</strong>
        <p>{analysis.summary}</p>
      </div>

      {analysis.audience?.length > 0 && (
        <div className="nl-ai-section">
          <h4><Users size={16} /> Who this notice affects</h4>
          <div className="nl-ai-tags">
            {analysis.audience.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        </div>
      )}

      {analysis.deadlines?.length > 0 && (
        <div className="nl-ai-section">
          <h4><Clock3 size={16} /> Deadlines</h4>
          {analysis.deadlines.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>
                {item.date || "Date not specified"}
                {item.time ? ` · ${item.time}` : ""}
              </p>
              {item.uncertainty && (
                <p className="nl-ai-warning">{item.uncertainty}</p>
              )}
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </div>
      )}

      {analysis.events?.length > 0 && (
        <div className="nl-ai-section">
          <h4><CalendarDays size={16} /> Events</h4>
          {analysis.events.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>
                {item.date || "Date not specified"}
                {item.time ? ` · ${item.time}` : ""}
              </p>
              {item.location && <p>Location: {item.location}</p>}
              {item.uncertainty && (
                <p className="nl-ai-warning">{item.uncertainty}</p>
              )}
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </div>
      )}

      {analysis.tasks?.length > 0 && (
        <div className="nl-ai-section">
          <h4><ClipboardList size={16} /> Suggested tasks</h4>

          {analysis.tasks.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
              {item.deadline && <p>Deadline: {item.deadline}</p>}
              {item.uncertainty && (
                <p className="nl-ai-warning">{item.uncertainty}</p>
              )}
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </div>
      )}

      {analysis.requirements?.length > 0 && (
        <div className="nl-ai-section">
          <h4><CheckCircle2 size={16} /> Requirements</h4>
          {analysis.requirements.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </div>
      )}

      {analysis.eligibility?.length > 0 && (
        <div className="nl-ai-section">
          <h4><Users size={16} /> Eligibility</h4>
          {analysis.eligibility.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.group}</strong>
              <p>{item.detail}</p>
              <Evidence text={item.evidence} page={item.page} />
            </article>
          ))}
        </div>
      )}

      {analysis.uncertainties?.length > 0 && (
        <div className="nl-ai-section nl-ai-uncertainties">
          <h4><AlertCircle size={16} /> Uncertainties</h4>
          {analysis.uncertainties.map((item, index) => (
            <article className="nl-ai-result-item" key={index}>
              <strong>{item.issue}</strong>
              <Evidence text={item.evidence} />
            </article>
          ))}
        </div>
      )}

      <p className="nl-ai-disclaimer">
        Check important information against the original notice.
      </p>
    </details>
  );
}

type ChatRole = "user" | "assistant";
type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
};

function AssistantPanel({
  notices,
  tasks,
  mode,
}: {
  notices: Notice[];
  tasks: Task[];
  mode: WorkspaceMode;
}) {
  const storageKey = `prism-ai-chat-v1-${mode}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadedStorageKey, setLoadedStorageKey] = useState("");
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [useWorkspaceContext, setUseWorkspaceContext] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadedStorageKey("");
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setMessages(Array.isArray(parsed) ? parsed.slice(-60) : []);
    } catch {
      setMessages([]);
    }
    setError("");
    setLoadedStorageKey(storageKey);
  }, [storageKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  useEffect(() => {
    if (loadedStorageKey !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-60)));
    } catch (storageError) {
      console.warn("PRISM chat history could not be saved:", storageError);
    }
  }, [messages, storageKey, loadedStorageKey]);

  const sendMessage = async (preset?: string) => {
    const prompt = (preset ?? input).trim();
    if (!prompt || isSending) return;
    if (prompt.length > 4000) {
      setError("Please keep each message under 4,000 characters.");
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
      createdAt: Date.now(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsSending(true);

    const documentContext = useWorkspaceContext
      ? {
          mode,
          documents: notices.slice(0, 8).map((notice) => ({
            title: notice.title,
            date: notice.date,
            content: notice.content.slice(0, 4500),
            analysis: notice.analysis
              ? {
                  summary: notice.analysis.summary,
                  deadlines: notice.analysis.deadlines.slice(0, 8),
                  events: notice.analysis.events.slice(0, 8),
                  tasks: notice.analysis.tasks.slice(0, 8),
                  requirements: notice.analysis.requirements.slice(0, 8),
                  eligibility: notice.analysis.eligibility.slice(0, 8),
                }
              : undefined,
          })),
          tasks: tasks.slice(0, 20).map((task) => ({
            title: task.title,
            detail: task.detail,
            done: task.done,
            sourceDocument: task.notice,
          })),
        }
      : { mode, documents: [], tasks: [] };

    try {
      const response = await fetch(AI_WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          messages: nextMessages.slice(-12).map(({ role, content }) => ({ role, content })),
          context: documentContext,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || typeof result.reply !== "string") {
        throw new Error(result.error || `AI request failed (${response.status}).`);
      }
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: result.reply.trim(),
          createdAt: Date.now(),
        },
      ]);
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "PRISM could not reach its AI service. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const startNewChat = () => {
    if (messages.length > 0 && !window.confirm("Start a new conversation? This clears the saved chat for this workspace mode.")) return;
    setMessages([]);
    setError("");
    setInput("");
  };

  const suggestions = useWorkspaceContext
    ? [
        "Summarise my saved documents.",
        "What deadlines should I pay attention to?",
        "Turn my pending tasks into a practical plan.",
        "Explain the most important information in my workspace.",
      ]
    : [
        "Help me plan my week.",
        "Explain a difficult topic in simple terms.",
        "Help me brainstorm a project.",
        "Review and improve a piece of writing.",
      ];

  return (
    <section className="prism-assistant">
      <div className="prism-assistant-header">
        <div className="prism-assistant-identity">
          <span className="prism-assistant-mark"><Bot size={22} /></span>
          <div>
            <span className="nl-eyebrow">PRISM INTELLIGENCE</span>
            <h2>AI Assistant</h2>
            <p>General help, ideas and answers grounded in your workspace.</p>
          </div>
        </div>
        <button className="prism-chat-new" onClick={startNewChat} type="button">
          <PlusCircle size={16} /> New chat
        </button>
      </div>

      <div className="prism-chat-toolbar">
        <label className="prism-context-toggle">
          <input
            type="checkbox"
            checked={useWorkspaceContext}
            onChange={(event) => setUseWorkspaceContext(event.target.checked)}
          />
          <span>Use my workspace context</span>
        </label>
        <span className="prism-chat-mode">{mode === "education" ? "EDUCATION" : "BUSINESS"} MODE</span>
      </div>

      <div className="prism-chat-transcript" aria-live="polite">
        {messages.length === 0 ? (
          <div className="prism-chat-welcome">
            <span className="prism-chat-welcome-icon"><Sparkles size={25} /></span>
            <h3>What would you like to work on?</h3>
            <p>
              Ask a general question, explore an idea, or get help understanding
              the documents and tasks saved in this workspace.
            </p>
            <div className="prism-chat-suggestions">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => sendMessage(suggestion)}>
                  {suggestion}<ChevronRight size={14} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="prism-chat-messages">
            {messages.map((message) => (
              <article className={`prism-chat-message ${message.role}`} key={message.id}>
                <span className="prism-chat-message-icon">
                  {message.role === "assistant" ? <Bot size={17} /> : <UserRound size={16} />}
                </span>
                <div className="prism-chat-message-body">
                  <strong>{message.role === "assistant" ? "PRISM AI" : "YOU"}</strong>
                  <p>{message.content}</p>
                </div>
              </article>
            ))}
            {isSending && (
              <div className="prism-chat-thinking"><span /><span /><span /> PRISM is thinking</div>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="prism-chat-error" role="alert">{error}</p>}

      <form
        className="prism-chat-composer"
        onSubmit={(event) => {
          event.preventDefault();
          void sendMessage();
        }}
      >
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void sendMessage();
            }
          }}
          placeholder="Message PRISM AI..."
          rows={2}
          maxLength={4000}
          disabled={isSending}
        />
        <div className="prism-chat-composer-bottom">
          <span>Enter to send · Shift + Enter for a new line</span>
          <button type="submit" disabled={!input.trim() || isSending} aria-label="Send message">
            <Send size={17} />
          </button>
        </div>
      </form>
      <p className="prism-chat-disclaimer">
        AI can make mistakes. Verify important information against your original documents.
        {useWorkspaceContext ? ` Context includes up to ${notices.length} saved documents and ${tasks.length} tasks.` : " Workspace context is turned off."}
      </p>
    </section>
  );
}

function Workspace() {
  const [page, setPage] = useState<Page>("dashboard");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(
    dateKey(new Date()),
  );
  const [notices, setNotices] = useState<Notice[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAddNotice, setShowAddNotice] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [workspaceMode, setWorkspaceMode] =
    useState<WorkspaceMode>("education");
  const [analysis, setAnalysis] =
    useState<WorkspaceAnalysis | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);

  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function initialise() {
      try {
        const savedData = await loadWorkspace();

        if (!cancelled) {
          setNotices(savedData.notices);
          setTasks(savedData.tasks);
          setWorkspaceMode(savedData.mode ?? "education");
          setStorageError("");
        }
      } catch (error) {
        console.error("NoticeLens loading error:", error);

        if (!cancelled) {
          setStorageError(
            "Your saved information could not be loaded. Please check your browser storage settings.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoaded(true);
        }
      }
    }

    initialise();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || storageError) return;

    let cancelled = false;

    setIsSaving(true);

    const timeout = window.setTimeout(async () => {
      try {
        await saveWorkspace({
          notices,
          tasks,
          mode: workspaceMode,
        });

        if (!cancelled) {
          setStorageError("");
          setIsSaving(false);
        }
      } catch (error) {
        console.error("NoticeLens saving error:", error);

        if (!cancelled) {
          setStorageError(
            "Your latest changes could not be saved. Check your browser storage settings.",
          );
          setIsSaving(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [notices, tasks, isLoaded, storageError, workspaceMode]);

  const modeNotices = notices.filter(
    (notice) => (notice.mode ?? "education") === workspaceMode,
  );

  const modeTasks = tasks.filter(
    (task) => (task.mode ?? "education") === workspaceMode,
  );

  const activeNotices = modeNotices.filter((notice) => !notice.archived);
  const archivedNotices = modeNotices.filter((notice) => notice.archived);

  const pendingTasks = modeTasks.filter((task) => !task.done);
  const completedTasks = modeTasks.filter((task) => task.done);

  const filteredNotices = modeNotices.filter((notice) => {
    const query = search.toLowerCase();

    const matchesSearch =
      notice.title.toLowerCase().includes(query) ||
      notice.content.toLowerCase().includes(query);

    return page === "archive"
      ? notice.archived && matchesSearch
      : !notice.archived && matchesSearch;
  });

  const calendarEntries: CalendarEntry[] = [];

  modeNotices
    .filter((notice) => !notice.archived)
    .forEach((notice) => {
      const analysis = notice.analysis;
      if (!analysis) return;

      (analysis.deadlines || []).forEach((item, index) => {
        const range = parseCalendarRange(item.date);
        if (!range) return;

        calendarEntries.push({
          id: `deadline-${notice.id}-${index}`,
          title: item.title,
          kind: "deadline",
          ...range,
          time: item.time || null,
          location: null,
          noticeId: notice.id,
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });

      (analysis.events || []).forEach((item, index) => {
        const range = parseCalendarRange(item.date);
        if (!range) return;

        calendarEntries.push({
          id: `event-${notice.id}-${index}`,
          title: item.title,
          kind: "event",
          ...range,
          time: item.time || null,
          location: item.location || null,
          noticeId: notice.id,
          noticeTitle: notice.title,
          evidence: item.evidence,
          page: item.page,
        });
      });
    });

  modeTasks.forEach((task) => {
    const deadlineMatch = task.detail.match(/Deadline:\s*([^·]+)/i);
    if (!deadlineMatch) return;

    const range = parseCalendarRange(deadlineMatch[1]);
    if (!range) return;

    const linkedNotice = notices.find(
      (notice) => notice.id === task.noticeId,
    );
    if (!linkedNotice || linkedNotice.archived) return;

    calendarEntries.push({
      id: `task-${task.id}`,
      title: task.title,
      kind: "task",
      ...range,
      time: null,
      location: null,
      noticeId: linkedNotice.id,
      noticeTitle: linkedNotice.title,
      evidence: "",
      taskId: task.id,
    });
  });

  // Smart Dashboard calculations
  const today = new Date();
  const todayKey = dateKey(today);
  const nextWeek = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 7,
  );
  const nextWeekKey = dateKey(nextWeek);

  const todaysTasks = pendingTasks.filter(
    (task) => getTaskDeadlineKey(task) === todayKey,
  );

  const upcomingDeadlines = calendarEntries
    .filter(
      (entry) =>
        entry.kind === "deadline" &&
        entry.startDate >= todayKey &&
        entry.startDate <= nextWeekKey,
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const upcomingEvents = calendarEntries
    .filter(
      (entry) =>
        entry.kind === "event" &&
        entry.endDate >= todayKey &&
        entry.startDate <= nextWeekKey,
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const overdueTasks = pendingTasks
    .filter((task) => {
      const deadline = getTaskDeadlineKey(task);
      return deadline !== null && deadline < todayKey;
    })
    .sort((a, b) =>
      (getTaskDeadlineKey(a) || "").localeCompare(
        getTaskDeadlineKey(b) || "",
      ),
    );

  const recentNotices = [...activeNotices]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const todayDeadlines = calendarEntries.filter(
    (entry) => entry.kind === "deadline" && entry.startDate === todayKey,
  );

  const openDashboardNotice = (notice: Notice) => {
    setSearch(notice.title);
    setPage("notices");
  };

  const openDashboardCalendarEntry = (entry: CalendarEntry) => {
    setCalendarMonth(() => {
      const [year, month] = entry.startDate.split("-").map(Number);
      return new Date(year, month - 1, 1);
    });

    setSelectedCalendarDate(entry.startDate);
    setPage("calendar");
  };

  const calendarStart = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  );
  const calendarOffset = (calendarStart.getDay() + 6) % 7;
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      1 - calendarOffset + index,
    );
    const key = dateKey(date);

    return {
      date,
      key,
      isCurrentMonth: date.getMonth() === calendarMonth.getMonth(),
      isToday: key === dateKey(new Date()),
      entries: calendarEntries.filter(
        (entry) => key >= entry.startDate && key <= entry.endDate,
      ),
    };
  });

  const selectedDayEntries = calendarEntries.filter(
    (entry) =>
      selectedCalendarDate >= entry.startDate &&
      selectedCalendarDate <= entry.endDate,
  );

  const changeCalendarMonth = (direction: number) => {
    const nextMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + direction,
      1,
    );
    setCalendarMonth(nextMonth);
    setSelectedCalendarDate(dateKey(nextMonth));
  };

  const openCalendarNotice = (title: string) => {
    setSearch(title);
    setPage("notices");
  };

  const openPage = (nextPage: Page) => {
    setPage(nextPage);
    setMobileOpen(false);
    setSearch("");
  };

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  };

  const toggleSelectedTask = (index: number) => {
    setSelectedTasks((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  };

  const resetAnalysis = () => {
    setAnalysis(null);
    setSelectedTasks([]);
  };

  const runAnalysis = async () => {
    if (!noticeContent.trim()) {
      setNoticeMessage("Enter or upload document text before analysing it.");
      return;
    }

    setIsAnalyzing(true);
    setNoticeMessage("");
    resetAnalysis();

    try {
      setProcessingMessage("Sending document to PRISM AI...");

      const result = await analyseNotice(noticeContent, workspaceMode);

      setAnalysis(result);

      if (workspaceMode === "education") {
        const educationResult = result as NoticeAnalysis;
        setSelectedTasks(
          educationResult.tasks.map((_, index) => index),
        );
      } else {
        const businessResult = result as BusinessAnalysis;
        setSelectedTasks(
          businessResult.actionItems.map((_, index) => index),
        );
      }

      setNoticeMessage(
        "AI analysis complete. Review the results before saving.",
      );
    } catch (error) {
      console.error("PRISM AI error:", error);

      setNoticeMessage(
        error instanceof Error
          ? error.message
          : "AI analysis failed. Please try again.",
      );
    } finally {
      setIsAnalyzing(false);
      setProcessingMessage("");
    }
  };

  const addNotice = () => {
    if (!noticeTitle.trim() || !noticeContent.trim()) {
      setNoticeMessage("Please enter both a title and notice text.");
      return;
    }

    const newNoticeId = Date.now();

    const newNotice: Notice = {
      id: newNoticeId,
      title: noticeTitle.trim(),
      content: noticeContent.trim(),
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).toUpperCase(),
      archived: false,
      mode: workspaceMode,
      ...(analysis && workspaceMode === "education"
        ? { analysis: analysis as NoticeAnalysis }
        : {}),
    };

    const selectedTaskItems: Task[] = [];

    if (analysis && workspaceMode === "education") {
      const educationAnalysis = analysis as NoticeAnalysis;

      selectedTasks.forEach((index) => {
        const item = educationAnalysis.tasks[index];

        if (!item) return;

        selectedTaskItems.push({
          id: newNoticeId + selectedTaskItems.length + 1,
          title: item.title,
          detail: [
            item.detail,
            item.deadline ? `Deadline: ${item.deadline}` : "",
          ]
            .filter(Boolean)
            .join(" · "),
          done: false,
          notice: noticeTitle.trim(),
          noticeId: newNoticeId,
          mode: workspaceMode,
        });
      });
    }

    if (analysis && workspaceMode === "business") {
      const businessAnalysis = analysis as BusinessAnalysis;

      selectedTasks.forEach((index) => {
        const item = businessAnalysis.actionItems[index];

        if (!item) return;

        selectedTaskItems.push({
          id: newNoticeId + selectedTaskItems.length + 1,
          title: item.title,
          detail: [
            item.owner ? `Owner: ${item.owner}` : "",
            item.deadline ? `Deadline: ${item.deadline}` : "",
            item.priority ? `Priority: ${item.priority}` : "",
            item.uncertainty || "",
          ]
            .filter(Boolean)
            .join(" · "),
          done: false,
          notice: noticeTitle.trim(),
          noticeId: newNoticeId,
          mode: workspaceMode,
        });
      });
    }

    const newTasks = selectedTaskItems;

    setNotices((current) => [newNotice, ...current]);

    if (newTasks.length > 0) {
      setTasks((current) => [...newTasks, ...current]);
    }

    setNoticeTitle("");
    setNoticeContent("");
    setNoticeMessage("");
    resetAnalysis();
    setShowAddNotice(false);
    setPage("notices");
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    const allowedExtensions = [
      ".txt",
      ".md",
      ".pdf",
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
    ];

    if (!allowedExtensions.includes(extension)) {
      setNoticeMessage(
        "Unsupported file. Please upload a PDF, image, TXT or Markdown file.",
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setNoticeMessage("This file is larger than the 10 MB limit.");
      event.target.value = "";
      return;
    }

    setIsProcessing(true);
    setNoticeMessage("");
    resetAnalysis();
    setProcessingMessage("Preparing your document...");

    try {
      let extractedText = "";

      if (extension === ".txt" || extension === ".md") {
        setProcessingMessage("Reading text file...");
        extractedText = await file.text();
      } else if (extension === ".pdf") {
        extractedText = await extractPdfText(
          file,
          setProcessingMessage,
        );
      } else {
        extractedText = await extractImageText(
          file,
          setProcessingMessage,
        );
      }

      if (!extractedText.trim()) {
        setNoticeMessage(
          "No readable text was found. Try a clearer document or enter the notice manually.",
        );
        return;
      }

      setNoticeTitle(file.name.replace(/\.[^/.]+$/, ""));
      setNoticeContent(extractedText);
      setNoticeMessage(
        "Text extracted successfully. Review it, then run AI analysis.",
      );
    } catch (error) {
      console.error("NoticeLens document processing error:", error);

      setNoticeMessage(
        error instanceof Error
          ? error.message
          : "This document could not be processed. Please try another file.",
      );
    } finally {
      setIsProcessing(false);
      setProcessingMessage("");

      event.target.value = "";
    }
  };

  const archiveNotice = (id: number) => {
    setNotices((current) =>
      current.map((notice) =>
        notice.id === id ? { ...notice, archived: true } : notice,
      ),
    );
  };

  const restoreNotice = (id: number) => {
    setNotices((current) =>
      current.map((notice) =>
        notice.id === id ? { ...notice, archived: false } : notice,
      ),
    );
  };

  const deleteNotice = (id: number) => {
    const confirmed = window.confirm(
      "Permanently delete this notice? Its linked tasks will also be deleted. This action cannot be undone.",
    );

    if (!confirmed) return;

    const noticeToDelete = notices.find((notice) => notice.id === id);

    setNotices((current) =>
      current.filter((notice) => notice.id !== id),
    );

    setTasks((current) =>
      current.filter((task) => {
        // New tasks and successfully migrated older tasks use the ID.
        if (typeof task.noticeId === "number") {
          return task.noticeId !== id;
        }

        // An older task with no ID is only removed if its title
        // identifies exactly one notice and that is the notice deleted.
        if (!noticeToDelete) return true;

        const matchingNotices = notices.filter(
          (notice) => notice.title === task.notice,
        );

        if (
          matchingNotices.length === 1 &&
          matchingNotices[0].id === id
        ) {
          return false;
        }

        return true;
      }),
    );
  };

  const pageTitle: Record<Page, string> = {
    dashboard: "Your overview.",
    notices: "Your documents.",
    tasks: "Your tasks.",
    calendar: "Your calendar.",
    archive: "Document archive.",
    assistant: "Your AI assistant.",
  };

  const pageDescription: Record<Page, string> = {
    dashboard: "Everything important, brought into one place.",
    notices: "Your documents, intelligently organised.",
    tasks: "The actions that need your attention.",
    calendar: "Keep track of important dates.",
    archive: "Ask questions, explore ideas and understand your workspace.",
    assistant: "Ask anything, or let PRISM help you understand your saved information.",
  };

  if (!isLoaded) {
    return (
      <div className="nl-app">
        <div className="nl-empty-state">
          <Sparkles size={25} />
          <strong>Opening your workspace...</strong>
          <p>Loading your saved information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="nl-app">
      <aside className={`nl-sidebar ${mobileOpen ? "nl-sidebar-open" : ""}`}>
        <a href="/" className="nl-brand prism-workspace-brand">
          <span className="nl-brand-icon prism-workspace-mark">
            <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <path
                d="M22 4L39 34H5L22 4Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M22 4V34M5 34L22 23L39 34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M22 23L30 34H14L22 23Z"
                fill="currentColor"
                opacity=".25"
              />
            </svg>
          </span>
          <span className="prism-workspace-wordmark">
            PRISM<span>.</span>
          </span>
        </a>

        <div className="nl-side-label">WORKSPACE</div>

        <nav className="nl-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nl-nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => openPage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {item.id === "tasks" && pendingTasks.length > 0 && (
                  <small>{pendingTasks.length}</small>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nl-sidebar-bottom">
          <div className="nl-sidebar-note">
            <Sparkles size={17} />
            <strong>A clearer perspective.</strong>
            <p>Keep the important things within reach.</p>
          </div>

          <a href="/" className="nl-back-home">
            <ArrowLeft size={16} />
            Back to homepage
          </a>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="nl-mobile-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="nl-main">
        <header className="nl-topbar">
          <button
            className="nl-mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

          <div className="nl-breadcrumb">
            PRISM <ChevronRight size={13} /> WORKSPACE
          </div>

          <div className="nl-topbar-right">
            <span className="nl-prototype-label">
              <span />
              {isSaving ? "SAVING" : storageError ? "SAVE ISSUE" : "SAVED"}
            </span>
            <div className="nl-avatar">P</div>
          </div>
        </header>

        <div className="nl-content">
          {storageError && (
            <div className="nl-demo-note" role="alert">
              <AlertCircle size={16} />
              {storageError}
            </div>
          )}

          <div className="prism-mode-bar">
            <div className="prism-mode-caption">
              <strong>Workspace mode</strong>
              <span>
                {workspaceMode === "education"
                  ? "Education intelligence"
                  : "Business intelligence"}
              </span>
            </div>
            <div className="prism-mode-switch" aria-label="Choose workspace mode">
              <button
                type="button"
                className={workspaceMode === "education" ? "active" : ""}
                aria-pressed={workspaceMode === "education"}
                onClick={() => setWorkspaceMode("education")}
              >
                <GraduationCap size={16} />
                Education
              </button>
              <button
                type="button"
                className={workspaceMode === "business" ? "active" : ""}
                aria-pressed={workspaceMode === "business"}
                onClick={() => setWorkspaceMode("business")}
              >
                <BriefcaseBusiness size={16} />
                Business
              </button>
            </div>
          </div>

          <section className="nl-page-heading">
            <div>
              <span className="nl-eyebrow">PRISM INTELLIGENCE WORKSPACE</span>
              <h1>{pageTitle[page]}</h1>
              <p>{pageDescription[page]}</p>
            </div>

            <div className="prism-heading-actions">
              <button
                className="nl-primary-button"
                onClick={() => {
                  setNoticeMessage("");
                  setShowAddNotice(true);
                }}
              >
                <Plus size={17} />
                Add document
              </button>
            </div>
          </section>

          {page === "assistant" && (
            <AssistantPanel
              key={workspaceMode}
              notices={activeNotices}
              tasks={modeTasks}
              mode={workspaceMode}
            />
          )}

          {page === "dashboard" && (
            <>
              <section className="nl-stat-grid">
                <div className="nl-stat-card">
                  <div className="nl-stat-top">
                    <span>TOTAL DOCUMENTS</span>
                    <FileText size={19} />
                  </div>
                  <strong>{activeNotices.length}</strong>
                  <p>In your workspace</p>
                </div>

                <div className="nl-stat-card">
                  <div className="nl-stat-top">
                    <span>PENDING TASKS</span>
                    <Clock3 size={19} />
                  </div>
                  <strong>{pendingTasks.length}</strong>
                  <p>Still need your attention</p>
                </div>

                <div className="nl-stat-card">
                  <div className="nl-stat-top">
                    <span>COMPLETED TASKS</span>
                    <CheckCircle2 size={19} />
                  </div>
                  <strong>{completedTasks.length}</strong>
                  <p>Marked as completed</p>
                </div>

                <div className="nl-stat-card">
                  <div className="nl-stat-top">
                    <span>ARCHIVED</span>
                    <Archive size={19} />
                  </div>
                  <strong>{archivedNotices.length}</strong>
                  <p>Stored for later</p>
                </div>
              </section>

              <section className="nl-dashboard-grid">
                <div className="nl-panel nl-task-panel">
                  <div className="nl-panel-heading">
                    <div>
                      <span className="nl-eyebrow">RIGHT NOW</span>
                      <h2>Today's priorities</h2>
                    </div>
                    <Clock3 size={19} />
                  </div>

                  {todaysTasks.length === 0 && todayDeadlines.length === 0 ? (
                    <div className="nl-empty-state">
                      <CheckCircle2 size={23} />
                      <strong>Nothing urgent today.</strong>
                      <p>No saved tasks or deadlines are scheduled for today.</p>
                    </div>
                  ) : (
                    <>
                      {todayDeadlines.map((entry) => (
                        <button
                          className="nl-task-item"
                          key={entry.id}
                          onClick={() => openDashboardCalendarEntry(entry)}
                        >
                          <span className="nl-task-circle">
                            <Clock3 size={13} />
                          </span>
                          <span className="nl-task-text">
                            <strong>{entry.title}</strong>
                            <small>Notice deadline · {entry.noticeTitle}</small>
                          </span>
                          <ChevronRight size={16} />
                        </button>
                      ))}

                      {todaysTasks.map((task) => (
                        <button
                          className="nl-task-item"
                          key={task.id}
                          onClick={() => openPage("tasks")}
                        >
                          <span className="nl-task-circle">
                            <Circle size={13} />
                          </span>
                          <span className="nl-task-text">
                            <strong>{task.title}</strong>
                            <small>Task · {task.notice}</small>
                          </span>
                          <ChevronRight size={16} />
                        </button>
                      ))}
                    </>
                  )}
                </div>

                <div className="nl-panel">
                  <div className="nl-panel-heading">
                    <div>
                      <span className="nl-eyebrow">NEXT SEVEN DAYS</span>
                      <h2>Upcoming deadlines</h2>
                    </div>
                    <Clock3 size={19} />
                  </div>

                  {upcomingDeadlines.length === 0 ? (
                    <div className="nl-empty-state">
                      <CheckCircle2 size={23} />
                      <strong>No upcoming deadlines.</strong>
                      <p>No deadlines were found in the next seven days.</p>
                    </div>
                  ) : (
                    upcomingDeadlines.map((entry) => (
                      <button
                        className="nl-notice-item"
                        key={entry.id}
                        onClick={() => openDashboardCalendarEntry(entry)}
                      >
                        <span className="nl-notice-icon">
                          <Clock3 size={18} />
                        </span>
                        <span>
                          <strong>{entry.title}</strong>
                          <small>
                            {formatCalendarDate(entry.startDate)} · {entry.noticeTitle}
                          </small>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    ))
                  )}
                </div>

                <div className="nl-panel">
                  <div className="nl-panel-heading">
                    <div>
                      <span className="nl-eyebrow">WHAT'S COMING UP</span>
                      <h2>Upcoming events</h2>
                    </div>
                    <CalendarDays size={19} />
                  </div>

                  {upcomingEvents.length === 0 ? (
                    <div className="nl-empty-state">
                      <CalendarDays size={23} />
                      <strong>No upcoming events.</strong>
                      <p>Events extracted from your notices will appear here.</p>
                    </div>
                  ) : (
                    upcomingEvents.map((entry) => (
                      <button
                        className="nl-notice-item"
                        key={entry.id}
                        onClick={() => openDashboardCalendarEntry(entry)}
                      >
                        <span className="nl-notice-icon">
                          <CalendarDays size={18} />
                        </span>
                        <span>
                          <strong>{entry.title}</strong>
                          <small>
                            {formatCalendarDate(entry.startDate)}
                            {entry.startDate !== entry.endDate
                              ? ` – ${formatCalendarDate(entry.endDate)}`
                              : ""}
                          </small>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    ))
                  )}
                </div>

                <div className="nl-panel">
                  <div className="nl-panel-heading">
                    <div>
                      <span className="nl-eyebrow">NEEDS ATTENTION</span>
                      <h2>Overdue tasks</h2>
                    </div>
                    <AlertCircle size={19} />
                  </div>

                  {overdueTasks.length === 0 ? (
                    <div className="nl-empty-state">
                      <CheckCircle2 size={23} />
                      <strong>You're up to date.</strong>
                      <p>No unfinished tasks with past deadlines were found.</p>
                    </div>
                  ) : (
                    overdueTasks.map((task) => {
                      const deadline = getTaskDeadlineKey(task);
                      return (
                        <button
                          className="nl-task-item"
                          key={task.id}
                          onClick={() => openPage("tasks")}
                        >
                          <span className="nl-task-circle">
                            <AlertCircle size={13} />
                          </span>
                          <span className="nl-task-text">
                            <strong>{task.title}</strong>
                            <small>
                              Due {deadline ? formatCalendarDate(deadline) : ""} · {task.notice}
                            </small>
                          </span>
                          <ChevronRight size={16} />
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="nl-panel nl-notice-panel">
                  <div className="nl-panel-heading">
                    <div>
                      <span className="nl-eyebrow">RECENT INFORMATION</span>
                      <h2>Recent documents</h2>
                    </div>
                    <button
                      className="nl-text-link"
                      onClick={() => openPage("notices")}
                    >
                      View all <ChevronRight size={15} />
                    </button>
                  </div>

                  {recentNotices.length === 0 ? (
                    <div className="nl-empty-state">
                      <FileText size={23} />
                      <strong>Your document library is empty.</strong>
                      <p>Add your first document to get started.</p>
                    </div>
                  ) : (
                    recentNotices.map((notice) => (
                      <button
                        className="nl-notice-item"
                        key={notice.id}
                        onClick={() => openDashboardNotice(notice)}
                      >
                        <span className="nl-notice-icon">
                          <FileText size={18} />
                        </span>
                        <span>
                          <strong>{notice.title}</strong>
                          <small>{notice.date}</small>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    ))
                  )}
                </div>
              </section>

              <section className="nl-upload-banner">
                <div className="nl-upload-symbol">
                  <UploadCloud size={25} />
                </div>

                <div>
                  <span className="nl-eyebrow">YOUR SCHOOL CIRCULARS</span>
                  <h2>Have a new document?</h2>
                  <p>Add its original text and keep the information organised.</p>
                </div>

                <button
                  className="nl-secondary-button"
                  onClick={() => {
                    setNoticeMessage("");
                    resetAnalysis();
                    setShowAddNotice(true);
                  }}
                >
                  Add document <ArrowLeft size={15} />
                </button>
              </section>
            </>
          )}

          {(page === "notices" || page === "archive") && (
            <section className="nl-panel nl-library-panel">
              <div className="nl-library-toolbar">
                <div>
                  <span className="nl-eyebrow">
                    {page === "archive"
                      ? "STORED INFORMATION"
                      : "YOUR SCHOOL CIRCULARS"}
                  </span>

                  <h2>
                    {page === "archive" ? "Archived documents" : "Document library"}
                  </h2>
                </div>

                <label className="nl-search">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search documents..."
                  />
                </label>
              </div>

              {filteredNotices.length === 0 ? (
                <div className="nl-empty-state">
                  <FileText size={25} />
                  <strong>No documents found.</strong>
                  <p>
                    {search
                      ? "Try another search."
                      : "Your saved notices will appear here."}
                  </p>
                </div>
              ) : (
                <div className="nl-notice-list">
                  {filteredNotices.map((notice) => (
                    <article className="nl-library-notice" key={notice.id}>
                      <div className="nl-library-icon">
                        <FileText size={20} />
                      </div>

                      <div className="nl-library-copy">
                        <div className="nl-library-meta">
                          <span>
                            {page === "archive"
                              ? "ARCHIVED NOTICE"
                              : "SCHOOL NOTICE"}
                          </span>
                          <span>{notice.date}</span>
                        </div>

                        <h3>{notice.title}</h3>
                        <p>{notice.content}</p>

                        {notice.analysis && (
                          <SavedAnalysis analysis={notice.analysis} />
                        )}
                      </div>

                      <div className="nl-notice-actions">
                        {page === "archive" ? (
                          <button
                            onClick={() => restoreNotice(notice.id)}
                            title="Restore notice"
                          >
                            <ArrowLeft size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => archiveNotice(notice.id)}
                            title="Archive notice"
                          >
                            <Archive size={16} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteNotice(notice.id)}
                          title="Delete notice"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === "tasks" && (
            <section className="nl-panel nl-library-panel">
              <div className="nl-panel-heading">
                <div>
                  <span className="nl-eyebrow">YOUR RESPONSIBILITIES</span>
                  <h2>Task tracker</h2>
                </div>

                <span className="nl-task-count">
                  {completedTasks.length}/{tasks.length} COMPLETE
                </span>
              </div>

              <div className="nl-progress-track">
                <div
                  style={{
                    width: `${
                      tasks.length
                        ? (completedTasks.length / tasks.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              {tasks.length === 0 ? (
                <div className="nl-empty-state">
                  No tasks have been added yet.
                </div>
              ) : (
                <div className="nl-notice-list">
                  {tasks.map((task) => (
                    <button
                      className={`nl-task-item nl-full-task ${
                        task.done ? "done" : ""
                      }`}
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                    >
                      <span className="nl-task-circle">
                        {task.done && <Check size={13} />}
                      </span>

                      <span className="nl-task-text">
                        <strong>{task.title}</strong>
                        <small>{task.detail}</small>
                        <small>From: {task.notice}</small>
                      </span>

                      <span className="nl-task-status">
                        {task.done ? "COMPLETED" : "PENDING"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === "calendar" && (
            <section className="nl-panel nl-library-panel">
              <div className="nl-panel-heading">
                <div>
                  <span className="nl-eyebrow">YOUR SAVED INFORMATION</span>
                  <h2>Calendar</h2>
                  <p>
                    Deadlines, events and tasks extracted from your school notices.
                  </p>
                </div>

                <CalendarDays size={23} />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  margin: "24px 0 18px",
                  flexWrap: "wrap",
                }}
              >
                <h2 style={{ margin: 0 }}>
                  {MONTH_NAMES[calendarMonth.getMonth()]}{" "}
                  {calendarMonth.getFullYear()}
                </h2>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="nl-secondary-button"
                    onClick={() => changeCalendarMonth(-1)}
                    aria-label="Previous month"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <button
                    className="nl-secondary-button"
                    onClick={() => {
                      const today = new Date();
                      setCalendarMonth(
                        new Date(today.getFullYear(), today.getMonth(), 1),
                      );
                      setSelectedCalendarDate(dateKey(today));
                    }}
                  >
                    Today
                  </button>

                  <button
                    className="nl-secondary-button"
                    onClick={() => changeCalendarMonth(1)}
                    aria-label="Next month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  gap: "5px",
                }}
              >
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day) => (
                    <div
                      key={day}
                      style={{
                        textAlign: "center",
                        padding: "10px 2px",
                        fontSize: "12px",
                        fontWeight: 700,
                        opacity: 0.65,
                      }}
                    >
                      {day}
                    </div>
                  ),
                )}

                {calendarDays.map((day) => (
                  <button
                    key={day.key}
                    onClick={() => setSelectedCalendarDate(day.key)}
                    style={{
                      minWidth: 0,
                      minHeight: "88px",
                      padding: "8px 4px",
                      borderRadius: "9px",
                      border:
                        selectedCalendarDate === day.key
                          ? "2px solid var(--accent, #8b78ff)"
                          : "1px solid var(--border, rgba(128,128,128,.2))",
                      background:
                        selectedCalendarDate === day.key
                          ? "rgba(139,120,255,.10)"
                          : "transparent",
                      opacity: day.isCurrentMonth ? 1 : 0.35,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        display: "grid",
                        placeItems: "center",
                        borderRadius: "50%",
                        background: day.isToday
                          ? "var(--accent, #8b78ff)"
                          : "transparent",
                        color: day.isToday ? "#fff" : "inherit",
                        fontSize: "13px",
                        fontWeight: 700,
                      }}
                    >
                      {day.date.getDate()}
                    </span>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "3px",
                        width: "100%",
                      }}
                    >
                      {day.entries.slice(0, 2).map((entry) => (
                        <span
                          key={entry.id}
                          style={{
                            width: "7px",
                            height: "7px",
                            borderRadius: "50%",
                            background:
                              entry.kind === "deadline"
                                ? "#e5a13c"
                                : entry.kind === "task"
                                  ? "#4e9bda"
                                  : "#55ad82",
                          }}
                        />
                      ))}

                      {day.entries.length > 2 && (
                        <small style={{ fontSize: "9px" }}>
                          +{day.entries.length - 2}
                        </small>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "16px",
                  margin: "20px 0 26px",
                  fontSize: "12px",
                }}
              >
                <span>
                  <span style={{ color: "#e5a13c" }}>●</span> Deadlines
                </span>
                <span>
                  <span style={{ color: "#55ad82" }}>●</span> Events
                </span>
                <span>
                  <span style={{ color: "#4e9bda" }}>●</span> Tasks
                </span>
              </div>

              <div
                style={{
                  borderTop: "1px solid var(--border, rgba(128,128,128,.2))",
                  paddingTop: "22px",
                }}
              >
                <span className="nl-eyebrow">SELECTED DAY</span>
                <h3 style={{ marginTop: "8px" }}>
                  {formatCalendarDate(selectedCalendarDate)}
                </h3>

                {selectedDayEntries.length === 0 ? (
                  <div className="nl-empty-state">
                    <CalendarDays size={24} />
                    <strong>No scheduled items.</strong>
                    <p>
                      Nothing has been extracted for this date from your saved notices.
                    </p>
                  </div>
                ) : (
                  <div className="nl-notice-list">
                    {selectedDayEntries.map((entry) => {
                      const task = entry.taskId
                        ? tasks.find((item) => item.id === entry.taskId)
                        : null;

                      return (
                        <article
                          key={entry.id}
                          className="nl-library-notice"
                        >
                          <div
                            className="nl-library-icon"
                            style={{
                              color:
                                entry.kind === "deadline"
                                  ? "#e5a13c"
                                  : entry.kind === "task"
                                    ? "#4e9bda"
                                    : "#55ad82",
                            }}
                          >
                            {entry.kind === "deadline" ? (
                              <Clock3 size={20} />
                            ) : entry.kind === "task" ? (
                              <ListTodo size={20} />
                            ) : (
                              <CalendarDays size={20} />
                            )}
                          </div>

                          <div className="nl-library-copy">
                            <div className="nl-library-meta">
                              <span>
                                {entry.kind === "deadline"
                                  ? "DEADLINE"
                                  : entry.kind === "task"
                                    ? "TASK"
                                    : "EVENT"}
                              </span>
                              {entry.startDate !== entry.endDate && (
                                <span>
                                  {formatCalendarDate(entry.startDate)} –{" "}
                                  {formatCalendarDate(entry.endDate)}
                                </span>
                              )}
                            </div>

                            <h3>{entry.title}</h3>
                            {entry.time && <p>{entry.time}</p>}
                            {entry.location && (
                              <p>Location: {entry.location}</p>
                            )}
                            <p>From: {entry.noticeTitle}</p>

                            {entry.evidence && (
                              <Evidence
                                text={entry.evidence}
                                page={entry.page}
                              />
                            )}

                            <div
                              style={{
                                display: "flex",
                                gap: "9px",
                                flexWrap: "wrap",
                                marginTop: "12px",
                              }}
                            >
                              <button
                                className="nl-text-link"
                                onClick={() =>
                                  openCalendarNotice(entry.noticeTitle)
                                }
                              >
                                View source notice <ChevronRight size={14} />
                              </button>

                              {task && (
                                <button
                                  className="nl-text-link"
                                  onClick={() => toggleTask(task.id)}
                                >
                                  {task.done
                                    ? "Mark as pending"
                                    : "Mark task complete"}
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                style={{
                  marginTop: "26px",
                  paddingTop: "18px",
                  borderTop: "1px solid var(--border, rgba(128,128,128,.2))",
                  fontSize: "13px",
                  opacity: 0.7,
                }}
              >
                {calendarEntries.length} calendar entries from your saved notices and tasks.
              </div>
            </section>
          )}

          <footer className="nl-workspace-footer">
            <span>PRISM / WORKSPACE</span>
            <span>AN INDEPENDENT STUDENT PROJECT · 2026</span>
          </footer>
        </div>
      </main>

      {showAddNotice && (
        <div
          className="nl-modal-backdrop"
          onClick={() => {
            if (!isProcessing && !isAnalyzing) setShowAddNotice(false);
          }}
        >
          <section
            className="nl-add-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="nl-modal-heading">
              <div>
                <span className="nl-eyebrow">DOCUMENT LIBRARY</span>
                <h2>Add a document.</h2>
              </div>

              <button
                onClick={() => setShowAddNotice(false)}
                aria-label="Close"
                disabled={isProcessing || isAnalyzing}
              >
                <X size={20} />
              </button>
            </div>

            <button
              className="nl-file-upload"
              onClick={() => fileInput.current?.click()}
              disabled={isProcessing || isAnalyzing}
            >
              <UploadCloud size={22} />
              <strong>
                {isProcessing ? "Processing document..." : "Choose a document"}
              </strong>
              <span>PDF, PNG, JPG, WEBP, TXT and Markdown · Max 10 MB</span>
            </button>

            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,application/pdf,text/plain,text/markdown,image/png,image/jpeg,image/webp"
              hidden
              onChange={handleFile}
              disabled={isProcessing || isAnalyzing}
            />

            {isProcessing && (
              <div className="nl-demo-note">
                <Clock3 size={16} />
                {processingMessage || "Processing your document..."}
              </div>
            )}

            <div className="nl-form-divider">
              <span>OR ENTER IT MANUALLY</span>
            </div>

            <div className="nl-workspace-mode-switch" aria-label="Workspace analysis mode">
              <button
                type="button"
                className={workspaceMode === "education" ? "is-active" : ""}
                aria-pressed={workspaceMode === "education"}
                onClick={() => {
                  setWorkspaceMode("education");
                  resetAnalysis();
                }}
              >
                Education
              </button>
              <button
                type="button"
                className={workspaceMode === "business" ? "is-active" : ""}
                aria-pressed={workspaceMode === "business"}
                onClick={() => {
                  setWorkspaceMode("business");
                  resetAnalysis();
                }}
              >
                Business
              </button>
            </div>

            <label className="nl-form-label">
              DOCUMENT TITLE
              <input
                value={noticeTitle}
                onChange={(event) => setNoticeTitle(event.target.value)}
                placeholder="e.g. Annual examination schedule"
                disabled={isProcessing || isAnalyzing}
              />
            </label>

            <label className="nl-form-label">
              ORIGINAL DOCUMENT TEXT
              <textarea
                value={noticeContent}
                onChange={(event) => {
                  setNoticeContent(event.target.value);
                  resetAnalysis();
                }}
                placeholder="Paste the original school notice here..."
                rows={7}
                disabled={isProcessing || isAnalyzing}
              />
            </label>

            <button
              className="nl-secondary-button nl-ai-analyse-button"
              onClick={runAnalysis}
              disabled={
                isProcessing ||
                isAnalyzing ||
                !noticeContent.trim()
              }
            >
              {isAnalyzing ? (
                <>
                  <Clock3 size={17} /> Analysing notice...
                </>
              ) : (
                <>
                  <BrainCircuit size={17} /> Analyse with AI
                </>
              )}
            </button>

            {isAnalyzing && (
              <div className="nl-demo-note">
                <Sparkles size={16} />
                {processingMessage || "NoticeLens AI is analysing your notice..."}
              </div>
            )}

            {analysis && (
              <AnalysisResults
                analysis={analysis}
                selectedTasks={selectedTasks}
                onToggleTask={toggleSelectedTask}
              />
            )}

            {noticeMessage && (
              <p className="nl-form-message" role="status">
                {noticeMessage}
              </p>
            )}

            <div className="nl-modal-actions">
              <button
                className="nl-cancel-button"
                onClick={() => setShowAddNotice(false)}
                disabled={isProcessing || isAnalyzing}
              >
                Cancel
              </button>

              <button
                className="nl-primary-button"
                onClick={addNotice}
                disabled={isProcessing || isAnalyzing}
              >
                <Plus size={16} /> Save document
                {analysis && selectedTasks.length > 0
                  ? ` + ${selectedTasks.length} tasks`
                  : ""}
              </button>
            </div>

            <div className="nl-demo-note">
              <AlertCircle size={15} />
              Document text is extracted in your browser. When you choose
              Analyse with AI, the extracted text is sent to Cloudflare Workers
              AI for processing. Review the results against the original notice.
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Workspace;