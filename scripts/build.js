const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const publicFiles = ["index.html", "app.js", "styles.css", "template-data.js"];

function isProposalActive(proposal) {
  if (!proposal) return false;
  if (proposal.archived === true) return false;
  return proposal.active !== false;
}

function readProposal(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { filename: filePath, timeout: 1000 });
  return sandbox.window.CLIENT_PROPOSAL;
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function walkFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(fullPath));
    else files.push(fullPath);
  }
  return files;
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of publicFiles) {
  copyFile(path.join(root, file), path.join(dist, file));
}

const clientsDir = path.join(root, "clients");
const published = [];
const archived = [];

for (const name of fs.readdirSync(clientsDir).sort()) {
  if (!name.endsWith(".js")) continue;

  const src = path.join(clientsDir, name);
  const proposal = readProposal(src);
  const slug = proposal?.slug || name.replace(/\.js$/, "");

  if (isProposalActive(proposal)) {
    copyFile(src, path.join(dist, "clients", name));
    published.push(slug);
  } else {
    archived.push({ slug, file: src, proposal });
  }
}

const distFiles = walkFiles(dist);
const distText = distFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");

for (const item of archived) {
  if (distFiles.some((file) => path.basename(file) === path.basename(item.file))) {
    throw new Error(`Archived client file ${path.basename(item.file)} was published.`);
  }

  const sensitiveValues = [
    item.proposal?.quoteUrl,
    item.proposal?.client?.email,
    item.proposal?.client?.instagram,
    item.proposal?.client?.phone
  ].filter(Boolean);

  for (const value of sensitiveValues) {
    if (distText.includes(value)) {
      throw new Error(`Archived client data for "${item.slug}" is still present in the public build.`);
    }
  }
}

console.log(`Published proposals: ${published.join(", ") || "(none)"}`);
console.log(`Archived proposals: ${archived.map((item) => item.slug).join(", ") || "(none)"}`);
