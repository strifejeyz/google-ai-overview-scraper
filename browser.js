const puppeteer = require('puppeteer');
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Profile Switcher
let error_count = 0;
let profile_index = 0;
let profiles = [
  'Default',
  'Profile 1',
  'Profile 2',
  'Profile 3',
  'Profile 4'
];

const GetCurrentProfile = () => {
  const profile_name = profiles[profile_index];
  return `C:\\Users\\GrayFox\\AppData\\Local\\Google\\Chrome\\User Data\\${profile_name}`;
}
const RotateProfile = () => {
  profile_index = (profile_index + 1) % profiles.length;
  error_count = 0;
  console.log(`Rotated to ${profiles[profile_index]} - Error count reset`);
}
const SearchGoogle = async (query) => {
  console.log(`Using profile: ${profiles[profile_index]} (Error count: ${error_count})`);
  console.log('Launching browser...');

  const browser = await puppeteer.launch({
    // In 2026, 'shell' is the fastest, but 'true' is the most "human-like"
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    userDataDir: GetCurrentProfile(),
    args: [
      '--disable-blink-features=AutomationControlled',
      '--window-size=1920,1080',
      '--use-gl=desktop', // This is good, it helps spoof hardware
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', // Ensure this UA matches a real version of the Chrome executable you're using
      // '--window-position=-2400,-2400' move it offscreen.
    ]
  });

  console.log('Creating new page...');
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // Minimize the window using CDP
  const client = await page.target().createCDPSession();
  const {windowId} = await client.send('Browser.getWindowForTarget');
  /*await client.send('Browser.setWindowBounds', {
    windowId,
    bounds: {windowState: 'minimized'}
  });*/

  console.log('Navigating to Google...');
  await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}`, {
    waitUntil: 'networkidle2',
    timeout: 30000
  });

  console.log('Waiting for content...');
  try {
    await page.waitForSelector('#m-x-content', {timeout: 10000});
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));
  } catch (e) {
    console.log('AI Overview not found, might not be available for this query');
  }

  console.log('Extracting text...');
  const text = await page.evaluate(() => {
    // Remove unnecessary text
    const removals = "An AI Overview is not available for this searchCan't generate an AI overview right now. Try again later.";

    // We can't drill down further, it's all randomized classes/ids.
    const container = document.querySelector('#m-x-content');
    if (!container) return 'No Content';

    return container.textContent.replace(removals, '');
  });

  if (text !== "No Content") {
    console.log("Content Found!!!");
    error_count = 0; // Reset error count on success
  } else {
    error_count++;
    console.log(`No content found. Error count: ${error_count}`);

    if (error_count >= 3) {
      RotateProfile();
    }
  }

  await browser.close();

  // Special characters cleanup (If using with an LLM)
  return text
      // replace newlines, carriage returns, tabs with space
      .replace(/[\n\r\t]/g, ' ')

      // remove all other special characters
      .replace(/[^a-zA-Z0-9.,:;!?$%&()\-\/ ]+/g, '')

      // remove base64 image data (including trailing comma)
      .replace(/data:image\/[a-zA-Z]+;base64,[A-Za-z0-9+/=]+,?/g, '')

      // remove function declarations (loop until all are removed)
      .replace(/\(function\(\)[^;]*;/gs, '')

      // collapse multiple spaces into one
      .replace(/\s+/g, ' ')

      // remove leading/trailing spaces
      .trim();
}

// Declare endpoint for accepting POST request
// Pass 'query' to request body for your search.
app.post('/api/search', async (req, res) => {
  try {
    console.log(req.body)
    const {query} = req.body;
    const result = await SearchGoogle(query);
    res.json({result});
  } catch (error) {
    res.status(500).json({
      result: false,
      message: error.message
    });
  }
});

// If in docker, use host.docker.internal:3000
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});