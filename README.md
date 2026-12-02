# LinkedIn Chrome Extension README
This is a Google Chrome extension made to be used on LinkedIn with the purpose of helping track jobs applied for.

## Installation
There are three major steps to installing/setting up this project, first is the Google Sheets back end, downloading the code and finally setting up the Chrome extension.

### Google Sheets Backend
1. Create a new Google Sheet and name the current tab "Applied"
2. Click Extensions > Apps Script
3. Replace the code with the following:
```js
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSheet();
  sheet.appendRow(data.rows); 
  return ContentService.createTextOutput(JSON.stringify({ok: true, appended: 1})).setMimeType(ContentService.MimeType.JSON);
}
```
4. Create a new Web App deployment with the settings:
- Execute as: Me
- Who has access: Anyone
5. Save the Web App URL and keep secret/secure

### Code Set Up
1. Download all the files from the repo into a directory
2. Open `background.js` and paste the Web App URL in the `scriptUrl` variable:

```js const scriptUrl = "/*Paste URL here*/";```

### Extension Set Up
1. Navigate to ```chrome://extensions```, click ```Load unpacked``` and select the directory with the downloaded files

## Functionality
While viewing job postings in LinkedIn, you can use the extension to scrape the title, company, link, and hiring manager information, if available, and save it to the set up Google Sheet for easy tracking of jobs applied for.