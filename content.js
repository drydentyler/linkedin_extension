// Set up listener for "capture" message to capture data from given tab
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "capture") {
    // LinkedIn's classes and identifiers for all the information I want is well hidden but you can still find it all
    // by querying the DOM for the links

    // Query DOM for the job posting link, take the title and the href link
    const links = document.querySelectorAll('a[href^="https://www.linkedin.com/jobs/view/"]');
    const title = links[0].textContent;
    const href = links[0].href;

    // Query DOM for the company link
    const company = document.querySelectorAll('p > a[href^="https://www.linkedin.com/company/"]')[0].textContent;

    // Query DOM for all <p> elements and search for any that indicate a hiring manager
    const matches = Array.from(document.querySelectorAll("p"))
        .filter(p => p.textContent.includes("Meet the hiring team"));

    if (matches.length){
      // If there is one, query for their name and LinkedIn profile
      const contactProfile = document.querySelectorAll('a[href^="https://www.linkedin.com/in/"]')[0];
      
      // Manipulate the name string to get just the name and remove connection degree/title
      let contactName = contactProfile.textContent;
      contactName = contactName.substring(0, contactName.indexOf("•")).trim();

      const hiringManager = {
          name: contactName,
          profileLink: contactProfile.href
      };

        sendResponse({ jobTitle: title, jobLink: href, company: company, hiringManager: hiringManager });
    }

    sendResponse({ jobTitle: title, jobLink: href, company: company});
  }
});
