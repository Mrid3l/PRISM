export type Evidence = {
  text: string;
  page: number | null;
};

export type ExtractedDate = {
  value: string;
  evidence: Evidence;
  type: "deadline" | "event" | "other";
};

export type ExtractedRequirement = {
  description: string;
  evidence: Evidence;
};

export type ExtractedTask = {
  title: string;
  evidence: Evidence;
};

export type NoticeAnalysis = {
  audience: {
    value: string;
    evidence: Evidence;
  }[];
  dates: ExtractedDate[];
  requirements: ExtractedRequirement[];
  tasks: ExtractedTask[];
  events: {
    title: string;
    evidence: Evidence;
  }[];
  originalText: string;
  warnings: string[];
};

function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function getPageNumber(sentence: string): number | null {
  const match = sentence.match(/---\s*Page\s+(\d+)\s*---/i);

  return match ? Number(match[1]) : null;
}

function makeEvidence(sentence: string): Evidence {
  return {
    text: sentence.replace(/---\s*Page\s+\d+\s*---/gi, "").trim(),
    page: getPageNumber(sentence),
  };
}

function uniqueBy<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();

  return items.filter((item) => {
    const value = key(item).toLowerCase();

    if (seen.has(value)) return false;

    seen.add(value);
    return true;
  });
}

function extractAudience(
  sentences: string[],
): NoticeAnalysis["audience"] {
  const results: NoticeAnalysis["audience"] = [];

  const patterns = [
    /\bclass(?:es)?\s*(?:XI|XII|X|IX|VIII|VII|VI|V|IV|III|II|I|\d{1,2})(?:\s*(?:to|-)\s*(?:XI|XII|X|IX|VIII|VII|VI|V|IV|III|II|I|\d{1,2}))?\b/gi,
    /\b(?:all\s+)?students\b/gi,
    /\bparents\b/gi,
    /\bteachers\b/gi,
    /\bparticipants\b/gi,
  ];

  for (const sentence of sentences) {
    for (const pattern of patterns) {
      const matches = sentence.match(pattern);

      if (!matches) continue;

      for (const match of matches) {
        results.push({
          value: match.trim(),
          evidence: makeEvidence(sentence),
        });
      }
    }
  }

  return uniqueBy(
    results,
    (item) => `${item.value}-${item.evidence.text}`,
  );
}

function extractDates(
  sentences: string[],
): ExtractedDate[] {
  const results: ExtractedDate[] = [];

  const datePattern =
    /\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)\b/gi;

  const deadlineWords =
    /\b(submit|submission|deadline|last date|due date|register|registration|apply|application|complete by|before|on or before)\b/i;

  const eventWords =
    /\b(event|competition|examination|exam|meeting|workshop|ceremony|programme|program|celebration|festival|trip|sports day|annual day|held on|scheduled for)\b/i;

  for (const sentence of sentences) {
    const matches = sentence.match(datePattern);

    if (!matches) continue;

    let type: ExtractedDate["type"] = "other";

    if (deadlineWords.test(sentence)) {
      type = "deadline";
    } else if (eventWords.test(sentence)) {
      type = "event";
    }

    for (const match of matches) {
      results.push({
        value: match,
        evidence: makeEvidence(sentence),
        type,
      });
    }
  }

  return uniqueBy(
    results,
    (item) => `${item.value}-${item.evidence.text}`,
  );
}

function extractRequirements(
  sentences: string[],
): ExtractedRequirement[] {
  const results: ExtractedRequirement[] = [];

  const requirementPattern =
    /\b(must|should|have to|required to|need to|compulsory|mandatory|minimum|maximum|at least|not more than|bring|carry|attach|include|consist of|submit|provide|prepare)\b/i;

  for (const sentence of sentences) {
    if (!requirementPattern.test(sentence)) continue;

    results.push({
      description: sentence.replace(/---\s*Page\s+\d+\s*---/gi, "").trim(),
      evidence: makeEvidence(sentence),
    });
  }

  return uniqueBy(results, (item) => item.evidence.text);
}

function extractTasks(
  sentences: string[],
): ExtractedTask[] {
  const results: ExtractedTask[] = [];

  const actionPattern =
    /\b(submit|complete|prepare|bring|carry|register|apply|attend|collect|upload|download|participate|report|fill|deposit|pay|attach|provide)\b/i;

  for (const sentence of sentences) {
    if (!actionPattern.test(sentence)) continue;

    const cleaned = sentence
      .replace(/---\s*Page\s+\d+\s*---/gi, "")
      .trim();

    results.push({
      title: cleaned.length > 120
        ? `${cleaned.slice(0, 117)}...`
        : cleaned,
      evidence: makeEvidence(sentence),
    });
  }

  return uniqueBy(results, (item) => item.evidence.text);
}

function extractEvents(
  sentences: string[],
): NoticeAnalysis["events"] {
  const results: NoticeAnalysis["events"] = [];

  const eventPattern =
    /\b(competition|exhibition|workshop|seminar|meeting|ceremony|festival|celebration|sports day|annual day|educational trip|excursion|examination|exam|programme|program)\b/i;

  for (const sentence of sentences) {
    if (!eventPattern.test(sentence)) continue;

    results.push({
      title: sentence
        .replace(/---\s*Page\s+\d+\s*---/gi, "")
        .trim(),
      evidence: makeEvidence(sentence),
    });
  }

  return uniqueBy(results, (item) => item.evidence.text);
}

export function analyseNotice(input: string): NoticeAnalysis {
  const originalText = cleanText(input);

  if (!originalText) {
    return {
      audience: [],
      dates: [],
      requirements: [],
      tasks: [],
      events: [],
      originalText: "",
      warnings: ["No readable notice text was provided."],
    };
  }

  const sentences = extractSentences(originalText);

  const audience = extractAudience(sentences);
  const dates = extractDates(sentences);
  const requirements = extractRequirements(sentences);
  const tasks = extractTasks(sentences);
  const events = extractEvents(sentences);

  const warnings: string[] = [];

  if (dates.length === 0) {
    warnings.push("No recognisable dates were found.");
  }

  if (audience.length === 0) {
    warnings.push("The intended audience could not be identified.");
  }

  if (tasks.length === 0) {
    warnings.push("No clear action items were detected.");
  }

  warnings.push(
    "This is rule-based extraction, not AI verification. Review every result against the original notice.",
  );

  return {
    audience,
    dates,
    requirements,
    tasks,
    events,
    originalText,
    warnings,
  };
}
