# Run from the repository root. Use a new -Run for every attempt.
param(
    [ValidatePattern('^regression(-[a-z0-9]+)*$')][string]$Run = 'regression',
    [string]$Select = '.*',
    [switch]$Refinement,
    [switch]$FixedStudy,
    [switch]$Remaining,
    [switch]$Overview,
    [switch]$Rural,
    [switch]$Riverside,
    [switch]$City,
    [switch]$Cavalry,
    [switch]$Waterfront,
    [switch]$Garden,
    [switch]$Market,
    [switch]$Final
)
$ErrorActionPreference = 'Stop'
$base = '.review-output/phase-12c2/verification'
if ($Refinement) { $base = '.review-output/phase-12c2/refinement/verification' }
if ($FixedStudy) { $base = '.review-output/phase-12c2/fixed-lod-study/verification' }
if ($Final) { $base = '.review-output/phase-12c2/final/verification' }
if ($City) { $base = '.review-output/phase-12c4e/final' }
if ($Cavalry) { $base = '.review-output/phase-12c4e/cavalry/final' }
if ($Garden) { $base = '.review-output/phase-12c4g/final' }
if ($Waterfront) { $base = '.review-output/phase-12c4f/final' }
if ($Market) { $base = '.review-output/phase-12c4d/final' }
if ($Riverside) { $base = '.review-output/phase-12c4c/final' }
if ($Rural) { $base = '.review-output/phase-12c4b/final' }
if ($Overview) { $base = '.review-output/phase-12c4a/final' }
if ($Remaining) { $base = '.review-output/phase-12c3a/verification' }
$site = "$base/static"
$output = "$base/$Run"
$control = '.review-output/phase-12b/production/verification'
$archive = "$control/into-the-paintings-phase-12b2-verification-web.zip"
$checksum = '9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b'
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $checksum) {
    throw 'Unexpected Phase 12B.2 archive.'
}
foreach ($file in "$site/index.html", "$site/src/worlds/qingming-riverside/modular-building-registry.js",
                   "$control/static/index.html") {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
}
New-Item -ItemType Directory -Path $output | Out-Null
$script:failed = $false
function Invoke-OrdinaryRegression {
    param([string]$Name, [string[]]$Arguments)
    if ($Name -notmatch $Select) { return }
    $start = [DateTimeOffset]::UtcNow
    Write-Output "Starting $Name at $start"
    $log = "$output/$Name.log"
    & node @Arguments *> $log
    $code = $LASTEXITCODE
    $elapsed = [Math]::Round(([DateTimeOffset]::UtcNow - $start).TotalSeconds, 2)
    [ordered]@{
        name = $Name
        startedUtc = $start.ToString('o')
        seconds = $elapsed
        command = "node $($Arguments -join ' ')"
        exit = $code
    } | ConvertTo-Json -Compress | Add-Content -LiteralPath "$output/status.jsonl" -Encoding utf8
    Write-Output "$Name exit=$code duration=$elapsed log=$log"
    if ($code -ne 0) { $script:failed = $true }
}

foreach ($browser in 'chrome','msedge') {
    Invoke-OrdinaryRegression "education-$browser" @('tests/phase-6-review.mjs',
        '--root',$site,'--output',"$output/education",'--painting-baseline',"$control/static",'--browser',$browser)
}
Invoke-OrdinaryRegression 'entry' @('tests/phase-12b-entry.mjs',$site,"$output/entry")
foreach ($browser in 'chrome','msedge') {
    Invoke-OrdinaryRegression "worlds-$browser" @('tests/phase-9-multiworld.mjs',
        '--root',$site,'--output',"$output/worlds",'--browser',$browser)
    # This harness builds its own isolated candidate alongside the extracted control.
    Invoke-OrdinaryRegression "visual-$browser" @('tests/phase-9-visual.mjs',
        '--work-dir',"$output/visual",'--baseline-archive',$archive,'--baseline-sha256',$checksum,
        '--baseline-label','12B.2','--candidate-label','12C.2','--browser',$browser)
    Invoke-OrdinaryRegression "lifecycle-$browser" @('tests/phase-12b-lifecycle.mjs',$site,"$output/life",$browser)
    Invoke-OrdinaryRegression "walk-$browser" @('tests/phase-11a-traversal.mjs',
        '--root',$site,'--output',"$output/walk",'--current-anchors','--traversals','4','--browser',$browser)
    Invoke-OrdinaryRegression "bridge-$browser" @('tests/phase-12a-production.mjs',
        '--root',$site,'--output',"$output/bridge",'--browser',$browser)
    Invoke-OrdinaryRegression "smoke-$browser" @('tests/phase-11b-browser.mjs',
        '--root',$site,'--output',"$output/smoke",'--browser',$browser)
    $composition = @('tests/phase-11c-refinement.mjs',
        '--root',$site,'--baseline',"$control/static",'--output',"$output/canonical",'--browser',$browser)
    if ($City -or $Cavalry) {
        $composition[4] = '.review-output/phase-12c4d/final/static'
        $composition += '--city-baseline'
    }
    if ($Waterfront) {
        $composition[4] = '.review-output/phase-12c4e/cavalry/final/static'
        $composition += @('--city-baseline','--waterfront-baseline')
    }
    if ($Garden) {
        $composition[4] = '.review-output/phase-12c4f/final/static'
        $composition += @('--city-baseline','--garden-baseline')
    }
    if ($Market) { $composition += @('--market-baseline','.review-output/phase-12c4c/final/static') }
    Invoke-OrdinaryRegression "canonical-$browser" $composition
}
# Probe the accepted isolated gallery without loading it in an ordinary page.
Invoke-OrdinaryRegression 'gallery-chrome' @('tests/phase-12c1-gallery.mjs','chrome',"$output/gallery",'check')
if (-not (Test-Path -LiteralPath "$output/status.jsonl")) { throw 'No matching test.' }
if ($script:failed) { exit 1 }
