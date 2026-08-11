const fs = require('fs');
let code = fs.readFileSync('src/pages/Settings.tsx', 'utf8');

code = code.replace(
  'const [isSaved, setIsSaved] = useState(false);',
  `const [isSaved, setIsSaved] = useState(false);
  const [isAppearanceSaved, setIsAppearanceSaved] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  
  const handleSaveAppearance = () => {
    setIsAppearanceSaved(true);
    setTimeout(() => setIsAppearanceSaved(false), 3000);
  };
  
  const handleUploadLogo = () => {
    setIsUploadingLogo(true);
    setTimeout(() => setIsUploadingLogo(false), 2000);
  };
  
  const handleUploadBanner = () => {
    setIsUploadingBanner(true);
    setTimeout(() => setIsUploadingBanner(false), 2000);
  };`
);

code = code.replace(
  '<Button variant="outline" size="sm" className="w-full">Upload Logo</Button>',
  '<Button variant="outline" size="sm" className="w-full" onClick={handleUploadLogo}>{isUploadingLogo ? "Uploading..." : "Upload Logo"}</Button>'
);

code = code.replace(
  '<Button variant="outline" size="sm" className="w-full">Upload Banner Image</Button>',
  '<Button variant="outline" size="sm" className="w-full" onClick={handleUploadBanner}>{isUploadingBanner ? "Uploading..." : "Upload Banner Image"}</Button>'
);

code = code.replace(
  '<Button className="w-full">Save Appearance</Button>',
  '<Button className="w-full" onClick={handleSaveAppearance}>{isAppearanceSaved ? "Saved!" : "Save Appearance"}</Button>'
);

const integrationCodeOld = `<button key={integration} className="group border rounded-lg p-3 flex items-center justify-between bg-white dark:bg-slate-900 hover:border-indigo-500 hover:shadow-sm transition-all cursor-pointer text-left">
                    <span className="font-medium text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{integration}</span>
                    <Badge variant="secondary" className="text-[10px] group-hover:bg-indigo-100 group-hover:text-indigo-700 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-300">Connect</Badge>
                  </button>`;

const integrationCodeNew = `<button key={integration} onClick={(e) => {
                    const btn = e.currentTarget;
                    const badge = btn.querySelector('.badge-connect');
                    if (badge) {
                      badge.textContent = badge.textContent === 'Connect' ? 'Connected' : 'Connect';
                      if (badge.textContent === 'Connected') {
                        badge.classList.remove('bg-secondary');
                        badge.classList.add('bg-emerald-100', 'text-emerald-700');
                      } else {
                        badge.classList.add('bg-secondary');
                        badge.classList.remove('bg-emerald-100', 'text-emerald-700');
                      }
                    }
                  }} className="group border rounded-lg p-3 flex items-center justify-between bg-white dark:bg-slate-900 hover:border-indigo-500 hover:shadow-sm transition-all cursor-pointer text-left">
                    <span className="font-medium text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{integration}</span>
                    <Badge variant="secondary" className="badge-connect text-[10px] group-hover:bg-indigo-100 group-hover:text-indigo-700 dark:group-hover:bg-indigo-900 dark:group-hover:text-indigo-300">Connect</Badge>
                  </button>`;

code = code.replace(integrationCodeOld, integrationCodeNew);

fs.writeFileSync('src/pages/Settings.tsx', code);
