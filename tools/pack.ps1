# Builds the Chrome Web Store upload zip into dist/
$root = Split-Path $PSScriptRoot -Parent
$version = (Get-Content "$root\manifest.json" -Raw | ConvertFrom-Json).version
$dist = New-Item -ItemType Directory -Force "$root\dist"
$zip = "$dist\chatgpt-editor-expander-$version.zip"
if (Test-Path $zip) { Remove-Item $zip }
$items = 'manifest.json', '_locales', 'icons', 'content', 'popup' | ForEach-Object { "$root\$_" }
Compress-Archive -Path $items -DestinationPath $zip
Write-Output $zip
