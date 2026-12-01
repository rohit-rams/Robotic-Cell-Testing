# Robotic Cell Testing Dashboard

Live page: https://rohit-rams.github.io/Robotic-Cell-Testing/

## View
Open the page and choose a **Device Name**. View mode is read-only.

## Test a device
1. Press **Tester**.
2. Choose the **Device Name**. For a new device, type its name (for example `Demo02`) and press **Add device**.
3. Enter your **Tester name**.
4. For each test set the **Status**, then add the actual result and remarks. Your name and today's date are filled in.
5. Paste your GitHub token and press **Save online**. Other people see it after 1 to 2 minutes.

Without a token your changes stay in your own browser only. Use **Download CSV** to send them to someone who can save.

## GitHub token (once per tester)
The tester needs write access to this repository. A fine-grained token must be created for the repository owner:
GitHub > Settings > Developer settings > Fine-grained tokens > Generate new token >
Repository access: only `Robotic-Cell-Testing` > Permissions: **Contents: Read and write**.

Fine-grained tokens work only for repositories you own (or your organization's). A collaborator on
another person's repository has to use a classic token with the `public_repo` scope.

Never share a token or write it into a test result. This repository and page are public.

## Files
- `index.html` - the dashboard
- `results.json` - results for every device (written by **Save online**, on the `gh-pages` branch)
- `import.js` - load a CSV sheet: `git pull`, then `node import.js sheet.csv Demo01`

Results are saved to `gh-pages`, so pull that branch before pushing code changes.
