$url = "https://github.com/git-for-windows/git/releases/download/v2.48.1.windows.1/Git-2.48.1-64-bit.exe"
$out = "D:\git-install.exe"
Write-Host "Downloading Git for Windows (69 MB)..."
Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing
Write-Host "Download complete. Installing..."
Start-Process -FilePath $out -ArgumentList "/VERYSILENT", "/NORESTART", "/NOCANCEL", "/SP-", "/CLOSEAPPLICATIONS", "/RESTARTAPPLICATIONS", "COMPONENTS=gitlfs,assoc_sh,console,cmd" -Wait -NoNewWindow
Write-Host "Git installed successfully!"
Remove-Item $out -Force
