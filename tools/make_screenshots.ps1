# Renders the 1280x800 Chrome Web Store screenshots into store/screenshots/<lang>/ for every locale with headless Chrome.
$root = Split-Path $PSScriptRoot -Parent
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$page = ([Uri]"$root\store\screenshots\shot.html").AbsoluteUri
$profileDir = Join-Path $env:TEMP "gee-shots-profile"

foreach ($lang in (Get-ChildItem "$root\_locales" -Directory).Name) {
  $out = New-Item -ItemType Directory -Force "$root\store\screenshots\$lang"
  foreach ($n in 1..3) {
    $file = "$out\screenshot-$n.png"
    $chromeArgs = '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      "--user-data-dir=`"$profileDir`"", '--window-size=1280,800', '--virtual-time-budget=3000',
      "--screenshot=`"$file`"", "`"${page}?lang=$lang&shot=$n`""
    Start-Process $chrome -ArgumentList $chromeArgs -Wait -WindowStyle Hidden
    Write-Output $file
  }
}
