const closeBtn = document.getElementById("closeBtn");
const captureButton = document.getElementById('captureBtn');
const form = document.getElementById('captureForm');
const submitBtn = document.getElementById("submitBtn");
const spinner = document.getElementById('spinner');
const statusElement = document.getElementById('status');

closeBtn.addEventListener("click", () => window.close());

// Create event listener for the capture button
captureButton.addEventListener("click", async() => {
    // Hide the form and the capture button
    form.hidden = false;
    captureButton.hidden = true;

    // Get the jobInfoSection and contactInfoSection from the DOM
    const jobInfoSection = document.querySelector(".jobInfo");
    const contactInfoSection = document.querySelector(".contactInfo");

    // Get the current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true});

    try {
        // Send a message to the content.js to capture all the data on the current tab
        const response = await chrome.tabs.sendMessage(tab.id, {action: "capture"});

        // Take out the basic necessary information from the response
        const jobTitle = response.jobTitle;
        const jobLink = response.jobLink;
        const company = response.company;

        // Add this information to the popup HTML to be edited before submitting
        jobInfoSection.appendChild(createTextFormElements("company", company));
        jobInfoSection.appendChild(createTextFormElements("jobTitle", jobTitle));
        jobInfoSection.appendChild(createTextFormElements("jobLink", jobLink));


        if (response.hiringManager) {
            // Additionally create elements if there was hiring manager information
            const contactName = response.hiringManager.name;
            contactInfoSection.prepend(createTextFormElements("contactName", contactName ?? ""));

            const contactProfile = response.hiringManager.profileLink;
            contactInfoSection.prepend(createTextFormElements("contactProfile", contactProfile ?? ""));
        }
    } catch (e) {
        console.log("Send failed:", e.message);
    }
})

// Create event listener for the form submit button
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Scrape the values from the form
    const formValues = {
        jobTitle: form.elements.jobTitle.value,
        company: form.elements.company.value,
        jobLink: form.elements.jobLink.value,
        coverLetter: form.elements.coverLetter.checked,
        easyApply: form.elements.easyApply.checked,
        notes: form.elements.notes.value.trim()
    };

    // Scrape hiring manager info if it was there
    if (form.elements.contactName && form.elements.contactProfile) {
        formValues.contactName = form.elements.contactName.value;
        formValues.contactProfile = form.elements.contactProfile.value;
    }

    spinner.hidden = false;
    submitBtn.disabled = true;

    try {
        // send message to background.js to post the job to the Google Sheet
        const resp = await chrome.runtime.sendMessage({
            type: "POST_JOB",
            formValues: formValues
        });

        if (resp && resp.ok) {
            showStatus("Saved to sheet!");

            form.reset();
            form.hidden = true;

            jobInfoSection.replaceChildren();
            contactInfoSection.replaceChildren();            
        } else {
            showStatus(`Failed: ${resp?.error ?? "unknown error"}`, true);
        }
    } catch (e) {
        console.log(`Posting failed: ${e}`);
    } finally {
        spinner.hidden = true;
        submitBtn.disabled = false;
    }
})

function createTextFormElements(label, value) {
    // Helper function to create HTML input elements
    const textElement = document.createElement("input");
    const labelElement = document.createElement("p");
    const container = document.createElement("div");

    textElement.type = "text";
    textElement.name = label;
    textElement.value = value;

    labelElement.textContent = `${label}: `

    container.appendChild(labelElement);
    container.appendChild(textElement);

    return container;
}

function showStatus(message, isError = false) {
    console.log('setting status');
    console.log(message);
    statusElement.textContent = message;
    statusElement.className = isError ? "status error" : "status success";
    statusElement.hidden = false;
}
