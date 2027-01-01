/**
 * HTTP URL checks shared by local CI smoke and the post-deploy workflow.
 * No browser. Does not depend on live 8891 inventory counts.
 */

export const INNER_PAGES = [
  "/blog/used-car-inspection-cost",
  "/loan-calculator",
  "/car-valuation",
  "/tax-transfer-calculator",
  "/models",
  "/models/toyota-altis",
  "/kaohsiung-used-cars",
];

const LINE_HREF = /(?:https?:\/\/)?(?:page\.)?line\.me|href=["']\/line(?:["'/?#]|$)/i;

function normalizeBase(baseUrl) {
  return String(baseUrl || "").replace(/\/+$/, "");
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: "follow",
    headers: { "user-agent": "kunjia-smoke-check/1.0" },
    signal: AbortSignal.timeout(20000),
  });
  const text = await response.text();
  return { response, text };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertWellFormedXml(xml, label) {
  const trimmed = xml.trim();
  assert(trimmed.startsWith("<"), `${label} is not XML`);
  const stripped = trimmed
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "")
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "");
  const tagRe = /<\/?([A-Za-z_][\w:.-]*)\b[^>]*\/?>/g;
  const stack = [];
  let match;
  while ((match = tagRe.exec(stripped))) {
    const raw = match[0];
    const name = match[1];
    if (raw.startsWith("</")) {
      const last = stack.pop();
      assert(last === name, `${label} has mismatched closing tag </${name}>`);
    } else if (!raw.endsWith("/>")) {
      stack.push(name);
    }
  }
  assert(stack.length === 0, `${label} has unclosed tags: ${stack.join(", ")}`);
}

export async function runUrlChecks(baseUrl) {
  const base = normalizeBase(baseUrl);
  const results = [];

  const home = await fetchText(`${base}/`);
  assert(home.response.status === 200, `Homepage expected 200, got ${home.response.status}`);
  assert(home.text.includes("崑家"), "Homepage HTML does not contain 崑家");
  assert(LINE_HREF.test(home.text), "Homepage HTML has no LINE link (line.me or /line)");
  results.push("homepage 200 + 崑家 + LINE");

  for (const path of INNER_PAGES) {
    const page = await fetchText(`${base}${path}`);
    assert(page.response.status === 200, `${path} expected 200, got ${page.response.status}`);
    assert(/<h1[\s>]/i.test(page.text), `${path} HTML has no <h1>`);
    results.push(`${path} 200 + h1`);
  }

  const sitemap = await fetchText(`${base}/sitemap.xml`);
  assert(sitemap.response.status === 200, `sitemap.xml expected 200, got ${sitemap.response.status}`);
  assertWellFormedXml(sitemap.text, "sitemap.xml");
  assert(/<urlset[\s>]/i.test(sitemap.text), "sitemap.xml is missing <urlset>");
  assert(sitemap.text.includes("/kaohsiung-used-cars"), "sitemap.xml is missing /kaohsiung-used-cars");
  results.push("sitemap.xml valid XML with urlset");

  const robots = await fetchText(`${base}/robots.txt`);
  assert(robots.response.status === 200, `robots.txt expected 200, got ${robots.response.status}`);
  assert(robots.text.trim().length > 0, "robots.txt is empty");
  assert(/user-agent:/i.test(robots.text), "robots.txt is missing User-agent");
  for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "OAI-SearchBot"]) {
    assert(robots.text.includes(`User-agent: ${bot}`), `robots.txt is missing ${bot}`);
    const block = robots.text.split(`User-agent: ${bot}`)[1] || "";
    assert(/Allow:\s*\//.test(block.split("User-agent:")[0] || ""), `robots.txt does not allow ${bot}`);
  }
  results.push("robots.txt present");

  const llms = await fetchText(`${base}/llms.txt`);
  assert(llms.response.status === 200, `llms.txt expected 200, got ${llms.response.status}`);
  assert(llms.text.includes("崑家汽車"), "llms.txt does not mention 崑家汽車");
  assert(llms.text.includes("/kaohsiung-used-cars"), "llms.txt is missing the Kaohsiung used-car page");
  results.push("llms.txt present");

  return results;
}

const invokedPath = process.argv[1] ? decodeURIComponent(process.argv[1]) : "";
const isDirectRun = invokedPath.endsWith("urlChecks.mjs");

if (isDirectRun) {
  const baseUrl = process.argv[2] || process.env.SITE_URL;
  if (!baseUrl) {
    console.error("Usage: node tests/smoke/urlChecks.mjs <baseUrl>");
    process.exit(1);
  }
  runUrlChecks(baseUrl)
    .then((results) => {
      for (const line of results) console.log(`ok  ${line}`);
      console.log(`All URL checks passed for ${baseUrl}`);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    });
}
