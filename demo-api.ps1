# Live demo ng Accounting Integration API para sa video. Hindi ipinapakita ang mga key.
# Patakbuhin:  powershell -ExecutionPolicy Bypass -File .\demo-api.ps1
$base = 'http://52.63.85.26/api/accounting/integration'
$keys = @{}
Get-Content (Join-Path $PSScriptRoot 'integration-keys.txt') | ForEach-Object {
    $p = $_.Trim() -split '\s+'
    if ($p.Count -ge 3) { $keys[$p[0]] = $p[2] }
}
$today = Get-Date -Format 'yyyy-MM-dd'
$run = Get-Date -Format 'HHmmss'   # bagong reference bawat takbo

function Step($title) {
    Read-Host "`nPindutin ang Enter para sa susunod" | Out-Null
    Write-Host "=== $title ===" -ForegroundColor Cyan
}

function Call($method, $path, $key, $body) {
    $a = @{ Method = $method; Uri = "$base$path"; Headers = @{ 'X-API-Key' = $key }; UseBasicParsing = $true }
    if ($body) {
        $a.Body = ($body | ConvertTo-Json -Depth 5)
        $a.ContentType = 'application/json'
        Write-Host $a.Body -ForegroundColor DarkGray
    }
    Write-Host "$method $path"
    try {
        $r = Invoke-WebRequest @a
        Write-Host "Status $($r.StatusCode)" -ForegroundColor Green
        $r.Content | ConvertFrom-Json | ConvertTo-Json -Depth 8
    } catch {
        $resp = $_.Exception.Response
        if (-not $resp) { Write-Host $_.Exception.Message -ForegroundColor Red; return }
        Write-Host "Status $([int]$resp.StatusCode)" -ForegroundColor Yellow
        $stream = $resp.GetResponseStream()
        $stream.Position = 0
        (New-Object IO.StreamReader($stream)).ReadToEnd()
    }
}

function Line($code, $debit, $credit) {
    if ($debit) { @{ account_code = $code; debit = $debit } } else { @{ account_code = $code; credit = $credit } }
}

Step '1. Maling API key (dapat 401)'
Call GET '/ping' 'mali-na-key'

Step '2. Tamang key ng Sales system'
Call GET '/ping' $keys.sales

Step '3. Chart of Accounts (unang 6)'
(Invoke-RestMethod "$base/accounts" -Headers @{ 'X-API-Key' = $keys.sales }).data | Select-Object -First 6 code, name, type | Format-Table -AutoSize

$sale = @{ reference = "SO-DEMO-$run"; type = 'sale'; date = $today; description = 'POS sale demo'
    lines = @((Line '1000' 1120 0), (Line '4000' 0 1000), (Line '2200' 0 120)) }
Step '4. Sales system: mag-post ng benta (201)'
Call POST '/transactions' $keys.sales $sale

Step '5. Ipadala ulit ang parehong benta (200, duplicate)'
Call POST '/transactions' $keys.sales $sale

Step '6. Procurement system: bumili ng paninda'
Call POST '/transactions' $keys.inventory @{ reference = "PO-DEMO-$run"; type = 'purchase'; date = $today; description = 'Stock received demo'
    lines = @((Line '1200' 5000 0), (Line '1400' 600 0), (Line '2000' 0 5600)) }

Step '7. HR system: payroll'
Call POST '/transactions' $keys.hr @{ reference = "PAY-DEMO-$run"; type = 'payroll'; date = $today; description = 'Payroll demo'
    lines = @((Line '6000' 20000 0), (Line '2400' 0 1500), (Line '2300' 0 500), (Line '1010' 0 18000)) }

Step '8. Hindi balanseng entry (422)'
Call POST '/transactions' $keys.sales @{ reference = 'SO-DEMO-BAD'; type = 'sale'; date = $today; description = 'Mali'
    lines = @((Line '1000' 100 0), (Line '4000' 0 90)) }

Step '9. Basahin ang entries ng HR'
Call GET '/journal-entries?source=hr' $keys.hr

Write-Host "`nTapos. Buksan sa browser ang Accounting > Journal Entries." -ForegroundColor Cyan
