$port = 8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
try {
    $listener.Start()
} catch {
    Write-Host "Port $port is in use. Please close whatever is using it."
    Start-Sleep -Seconds 5
    exit
}

Write-Host "Server is running! Do not close this window."
Write-Host "Opening portfolio in your browser..."
Start-Process "http://localhost:$port/"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestUrl = $context.Request.Url.LocalPath
        if ($requestUrl -eq "/") { $requestUrl = "/index.html" }
        $filePath = Join-Path $PSScriptRoot $requestUrl
        
        if (Test-Path $filePath -PathType Leaf) {
            $buffer = [System.IO.File]::ReadAllBytes($filePath)
            $context.Response.ContentLength64 = $buffer.Length
            
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            switch ($ext) {
                ".css" { $context.Response.ContentType = "text/css" }
                ".js" { $context.Response.ContentType = "application/javascript" }
                ".html" { $context.Response.ContentType = "text/html" }
                ".png" { $context.Response.ContentType = "image/png" }
                ".jpg" { $context.Response.ContentType = "image/jpeg" }
                ".jpeg" { $context.Response.ContentType = "image/jpeg" }
                ".ico" { $context.Response.ContentType = "image/x-icon" }
                ".json" { $context.Response.ContentType = "application/json" }
                default { $context.Response.ContentType = "application/octet-stream" }
            }
            $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
        } else {
            $indexPath = Join-Path $PSScriptRoot "/index.html"
            if (Test-Path $indexPath -PathType Leaf) {
                $buffer = [System.IO.File]::ReadAllBytes($indexPath)
                $context.Response.ContentLength64 = $buffer.Length
                $context.Response.ContentType = "text/html"
                $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
            } else {
                $context.Response.StatusCode = 404
            }
        }
        $context.Response.OutputStream.Close()
    }
}
finally {
    $listener.Stop()
}

