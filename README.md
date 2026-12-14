# Testing Dashboard

Live page: https://rohit-rams.github.io/Robotic-Cell-Testing/

Two dashboards, chosen at the top of the page:
- **Product testing** - checks for each part when it is received: **Omni Box**, **Touch Display**, **USB Speaker**, **RealtekCam** and **MaixCam**.
- **Unit testing** - tests of a complete built system: **MHE-360**, **Tracker** and **Robotic Cell**.

Each item that is tested is one device: for example a serial number or a name like `Demo02`.
Links: add `#product` or `#unit` to the address to open that dashboard.

## View
Open the page, choose **Product testing** or **Unit testing**, then the product or unit, then the **Device Name**. View mode is read-only.

## Test a device
1. Press **Tester** and enter the tester password.
2. Choose the product or unit and the **Device Name**. For a new device, type its name (for example `Demo02`) and press **Add device**.
3. Enter your **Tester name** and the other fields shown.
4. For each test set the **Status**, then add the actual result and remarks. Your name and today's date are filled in.
5. To add a missing check, press **+ Add test case**. It is listed for every device of that product or unit.
   To remove a check, press **Delete test case** under it. When the CSV is published it is deleted for every device of that product or unit.
   **Restore deleted test cases** brings back what you deleted before you send the CSV.
   To share only test case changes, you can download the CSV without choosing a device.
6. Press **Download CSV** and send the file to the repository owner.

Changes are kept only in the tester's own browser until they are published.

## Publish a tester's results
```
git pull origin gh-pages
node import.js OmniBoxTesting_Demo02.csv
git commit -am "Test results: Omni Box Demo02"
git push origin main main:gh-pages
```
The product or unit and the device name are read from the sheet.

The tester password only hides the edit controls. It is not security: this repository and page are public.

## Test on this PC before publishing
```
py -m http.server 8000
```
Run it in this folder, then open http://localhost:8000/

## Files
- `index.html` - the dashboard
- `products.json` - Product testing: checks and published results
- `units.json` - Unit testing: tests and published results
- `import.js` - loads a CSV sheet into `products.json` or `units.json`
