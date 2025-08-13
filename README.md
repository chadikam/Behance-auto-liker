🎨 Behance Auto-Liker (Enhanced Like Detection)
📌 Overview
A JavaScript automation script for Behance that:

✅ Automatically likes (appreciates) projects

✅ Skips projects you’ve already liked

✅ Navigates to the next project automatically

✅ Has built-in safety limits to prevent excessive liking

⚠ Designed for personal use in your browser’s console — please respect Behance’s Terms of Service and use responsibly.

🚀 Features
Accurate Like Detection — Uses aria-label, data-adobe-analytics, CSS classes, and SVG fill checks to determine liked/unliked state

Automatic Navigation — Finds and clicks the “Next Project” button without accidentally clicking “Previous”

Skip Logic — Avoids clicking like on already appreciated projects

Safety Limit — Stops after a maximum number of likes (maxLikes) you set

Console Feedback — Logs actions, skips, and summaries in real time

📖 How to Use
Open a Behance project in your browser.

Open the developer console:

Chrome / Edge: F12 or Ctrl + Shift + J (Windows) / Cmd + Option + J (Mac)

Firefox: F12 or Ctrl + Shift + K (Windows) / Cmd + Option + K (Mac)

Paste the entire script into the console.

Use the available commands:
startAutoLiker();  // Start automation
stopAutoLiker();   // Stop automation
setMaxLikes(50);   // Change maximum likes before stopping
getStatus();       // Show current like/skip counts
⚙️ Settings
maxLikes — Default: 50. Prevents excessive liking

Page Load Delay — Waits 10 seconds after navigating to the next project before acting

Skip Conditions — Will not click like if:

aria-label contains "Unappreciate"

data-adobe-analytics contains "UnappreciateClick"

Button class contains "appreciated"

Heart icon fill is a liked-state color

🛠 Debugging Tools (Optional)
These helper functions are not required for the main automation to work, but can help with testing:
findLikeButton();  // Highlight and show like button status
findNextButton();  // Highlight and show next button details
⚠️ Warnings
Behance’s HTML/CSS may change, which could break detection

Excessive liking may trigger account limits — use moderately

This is for personal educational use only — you are responsible for how you use it

📊 Example Console Output
🚀 Starting Behance Auto-Liker (Enhanced Like Detection)...
🎯 Action 1 - Looking for like button...
❤️ Liked project!
✅ Like confirmed successful!
➡️ Moving to next project...
⏳ Waiting 10 seconds for page to load...
...
🛑 Automation stopped.
📊 Summary: 47 projects liked, 12 projects skipped
📈 Total projects processed: 59
