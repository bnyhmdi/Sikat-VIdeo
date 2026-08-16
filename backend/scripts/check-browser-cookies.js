const fs = require('fs');
const path = require('path');
const os = require('os');

const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');

const candidatePaths = [
  { name: 'Chrome Default', path: path.join(localAppData, 'Google', 'Chrome', 'User Data', 'Default', 'Network', 'Cookies') },
  { name: 'Edge Default', path: path.join(localAppData, 'Microsoft', 'Edge', 'User Data', 'Default', 'Network', 'Cookies') },
  { name: 'Brave Default', path: path.join(localAppData, 'BraveSoftware', 'Brave-Browser', 'User Data', 'Default', 'Network', 'Cookies') },
  { name: 'Firefox', path: path.join(appData, 'Mozilla', 'Firefox', 'Profiles') }
];

candidatePaths.forEach(c => {
  console.log(`${c.name}: Exists = ${fs.existsSync(c.path)}`);
});
