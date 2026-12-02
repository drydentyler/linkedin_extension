// This is the web app deployment URL, needs to be updated with each new deployment, also kept secret
const scriptUrl = "";

async function postToSheet(rows, scriptUrl, sheetTab, secret) {
  // Content-Type is text/plain on purpose: Apps Script web apps do not
  // answer CORS preflight (OPTIONS) requests, and text/plain avoids
  // triggering one. The payload is still JSON — the script parses it.
  const body = JSON.stringify({ secret, sheetTab, rows });
  const response = await fetch(scriptUrl, {
    method: "POST",
    redirect: "follow", // Apps Script redirects to script.googleusercontent.com
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: body,
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Apps Script ${response.status}: ${text.slice(0, 300)}`);
  }

  let result;
  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(`Apps Script returned non-JSON: ${text.slice(0, 300)}`);
  }
  if (!result.ok) throw new Error(`Apps Script error: ${result.error}`);
  return result;
}

async function handlePost(msg, sendResponse) {
    try {
        const formValues = msg.formValues;

        // Prep all the data to be a list of strings to be inserted in the sheet
        const jobTitle = formValues.jobTitle;
        const company = formValues.company;
        const jobLink = formValues.jobLink;
        const coverLetter = formValues.coverLetter ? "Yes" : "No";
        const easyApply = formValues.easyApply ? "Yes" : "No";
        const hiringManager = formValues.contactName ?? "";
        const managerLink = formValues.contactProfile ?? "";
        const notes = formValues.notes;

        const body = [new Date().toLocaleDateString("en-US"), jobTitle, company, jobLink, coverLetter, easyApply, hiringManager, managerLink, notes];
        
        // Post to sheet function
        const sheetResult = await postToSheet(
            body, 
            scriptUrl,
            "Applied",
            "" 
        );
        // Need to send JSON response back whether successful or not
        sendResponse({
            ok: true,
            count: body.length,
            appended: sheetResult.appended,
            body
        });
    } catch (e) {
        console.log(e);
        sendResponse({
            ok: false,
            error: String(e.message)
        });
    }
}

// Set up event listener for the "POST_JOB" message from the popup.js
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "POST_JOB") {
        // Pass necessary information to the handlePost function
        handlePost(msg, sendResponse);
        // Must always return true
        return true;
    }
})