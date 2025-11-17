const fs = require("fs");
const path = require("path");

// Directory where the built hashed CSS resides
const cssDir = path.join(__dirname, "../build/assets/css");

// Output path in static folder
const outputFile = path.join(__dirname, "../static/css/styles-latest.css");

// Find the hashed CSS (e.g., styles.073d90d0.css)
const cssFile = fs.readdirSync(cssDir).find(file => /^styles\.[a-f0-9]+\.css$/.test(file));

if (!cssFile) {
  console.error("No hashed styles file found.");
  process.exit(1);
}

// Copy hashed CSS to static folder with stable name
fs.copyFileSync(path.join(cssDir, cssFile), outputFile);

console.log(`Copied ${cssFile} → static/css/styles-latest.css`);

// Optionally update build/index.html so the deployed site references the
// remote stable CSS URL instead of the generated hashed asset.
// This helps when you want production to pull the CSS from an external
// stable URL (for example, https://docs.talawa.io/css/styles-latest.css).
try {
  const indexPath = path.join(__dirname, "../build/index.html");
  if (fs.existsSync(indexPath)) {
    let index = fs.readFileSync(indexPath, "utf8");

    // Pattern to match the generated stylesheet link (handles with/without leading slash)
    const cssHrefPattern = /<link[^>]*href=("|')\/?assets\/css\/styles\.[a-f0-9]+\.css\1[^>]*>/i;
    const remoteHref = 'https://docs.talawa.io/css/styles-latest.css';

    if (cssHrefPattern.test(index)) {
      // Replace the whole link tag with a link to the remote stable CSS
      index = index.replace(cssHrefPattern, `<link rel="stylesheet" href="${remoteHref}">`);
      fs.writeFileSync(indexPath, index, "utf8");
      console.log(`Rewrote build/index.html to reference remote CSS: ${remoteHref}`);
    } else {
      console.log("No generated styles link found in build/index.html — no rewrite performed.");
    }
  } else {
    console.log("build/index.html not found, skipping index rewrite.");
  }
} catch (err) {
  console.error("Failed to update build/index.html:", err);
}
