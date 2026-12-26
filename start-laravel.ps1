$ErrorActionPreference = 'Stop'

$projectPath = Join-Path $PSScriptRoot 'laravel-app'
$phpCandidates = @()
$installedPhp = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages\PHP.PHP.NTS.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe'

if (Test-Path $installedPhp) {
    $phpCandidates += $installedPhp
}

$pathPhp = Get-Command php -ErrorAction SilentlyContinue
if ($pathPhp) {
    $phpCandidates += $pathPhp.Source
}

$phpPath = $null
foreach ($candidate in $phpCandidates | Select-Object -Unique) {
    $versionOutput = & $candidate -r 'echo PHP_VERSION;'
    if ($versionOutput -match '^(\d+\.\d+\.\d+)') {
        if ([version]$Matches[1] -ge [version]'8.4.1') {
            $phpPath = $candidate
            break
        }
    }
}

if (-not $phpPath) {
    throw 'PHP 8.4.1 or later is required. Install it or add it to PATH.'
}

$env:Path = "$(Split-Path $phpPath);$env:Path"

if (-not (Test-Path (Join-Path $projectPath 'artisan'))) {
    throw "Laravel project was not found at $projectPath."
}

Push-Location $projectPath
try {
    npm run build
    if ($LASTEXITCODE -ne 0) {
        throw 'Frontend build failed. See the npm output above.'
    }

    $listener = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
    if ($listener) {
        Write-Host 'SmartRent is already running at http://127.0.0.1:8000'
        return
    }

    & $phpPath artisan serve --host=127.0.0.1 --port=8000
}
finally {
    Pop-Location
}
