# Robotic Cell Testing Dashboard

Live page: https://rohit-rams.github.io/Robotic-Cell-Testing/

## View
Open the page and choose a **Device Name**. View mode is read-only.

## Test a device
1. Press **Tester** and enter the tester password.
2. Choose the **Device Name**. For a new device, type its name (for example `Demo02`) and press **Add device**.
3. Enter your **Tester name**.
4. For each test set the **Status**, then add the actual result and remarks. Your name and today's date are filled in.
5. To add a missing check, press **+ Add test case**. It is listed for every device.
6. Press **Download CSV** and send the file to the repository owner.

Changes are kept only in the tester's own browser until they are published.

## Publish a tester's results
```
git pull origin gh-pages
node import.js RoboticCellTesting_Demo02.csv Demo02
git commit -am "Test results: Demo02"
git push origin main main:gh-pages
```

The tester password only hides the edit controls. It is not security: this repository and page are public.

## Files
- `index.html` - the dashboard
- `results.json` - published results for every device
- `import.js` - loads a CSV sheet into `results.json`
