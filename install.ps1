$npm = "C:\nvm4w\nodejs\npm.cmd"
$node = "C:\nvm4w\nodejs\node.exe"

Write-Output "Node version: $(& $node -v)"
Write-Output "npm version: $(& $npm -v)"

Write-Output "=== Installing CMS (Strapi 5) ==="
Set-Location "c:\Users\duolp\OneDrive\Desktop\Webcom\cms"
& $npm install --legacy-peer-deps
Write-Output "CMS install exit code: $LASTEXITCODE"

Write-Output "=== Installing Frontend ==="
Set-Location "c:\Users\duolp\OneDrive\Desktop\Webcom\frontend"
& $npm install --legacy-peer-deps
Write-Output "Frontend install exit code: $LASTEXITCODE"

Write-Output "=== ALL INSTALLS COMPLETE ==="
