# Google AI Overview Search Automation

A Node.js automation tool that searches Google and extracts AI Overview responses using Puppeteer and Express.

![Preview](preview.jpg)

## Features

- Automated Google search with AI Overview extraction only
- REST API endpoint for search queries
- Uses existing Chrome profile to bypass CAPTCHA and simulate authentic user behavior
- Handles rate limiting and unavailable overviews gracefully

**Note:** AI Overviews are typically available for informational queries like "what is...", "how to...", "why does...", etc. Navigational or transactional queries may not trigger an AI Overview.

## Prerequisites

- Node.js installed
- Google Chrome installed
- Existing Chrome user profile

**Note:** This tool has only been tested locally on Windows. Compatibility with Linux or other operating systems has not been verified.

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install puppeteer express cors
```

3. Update the Chrome paths in `browser.js`:
   - `executablePath`: Path to your Chrome executable
   - `userDataDir`: Path to your Chrome user profile

## Configuration

### Chrome User Profile Path

**To find your Chrome profile path:**
1. Open Chrome and go to `chrome://version/`
2. Look for "Profile Path"
3. Update the `userDataDir` in the code

### Important Notes

⚠️ **Container ID May Change**: The selector `#m-x-content` is used to capture AI Overview content. Google may update this ID in the future. If the automation stops working, inspect the page to find the updated container ID.

⚠️ **AI Overview Rate Limit**: After approximately **100 searches**, Google may limit AI Overview responses for your profile. If this occurs:
1. Change the `userDataDir` to point to a different Chrome profile
2. Example: Change from `Profile 1` to `Profile 2` or `Default`
3. The automation will work again with the new profile

## Usage

### 1. Start the Server

```bash
node browser.js
```

The server will start on `http://localhost:3000`

### 2. Make Search Requests

Send POST requests to the `/api/search` endpoint:

**Using cURL:**
```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d "{\"query\": \"what is artificial intelligence\"}"
```

**Using JavaScript (fetch):**
```javascript
fetch('http://localhost:3000/api/search', {
   method: 'POST',
   headers: {
      'Content-Type': 'application/json',
   },
   body: JSON.stringify({
      query: 'what is artificial intelligence'
   })
})
        .then(response => response.json())
        .then(data => console.log(data.result));
```

## API Reference

### POST `/api/search`

**Request Body:**
```json
{
   "query": "your search term"
}
```

**Response:**
```json
{
   "result": "AI Overview content text..."
}
```

**Error Response:**
```json
{
   "error": "error message"
}
```

## Response Handling

- If AI Overview is available, the cleaned text content is returned
- If AI Overview is not available, returns `"No Content"`
- Special characters are removed for cleaner output
- Multiple spaces are collapsed into single spaces

## Troubleshooting

### Browser doesn't launch
- Verify Chrome is installed at the `executablePath`
- Check that the Chrome profile path is correct
- Ensure Chrome isn't already running with the same profile

### AI Overview not found
- The query may not have an AI Overview available
- Container ID may have changed (see Configuration section)
- Rate limit may have been reached (switch profiles)

### Rate Limit Reached
When you hit the ~100 search limit:
1. Close the running server
2. Update `userDataDir` to a different Chrome profile
3. Restart the server

## License

MIT

## Disclaimer

This tool is for educational purposes. Be mindful of Google's Terms of Service and rate limits when using automated tools.