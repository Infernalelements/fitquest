# =============================================================================
# FitQuest — tools/serve.ps1
# -----------------------------------------------------------------------------
# Minimal static file server for local development (no Node/Python needed).
# Usage (from the project folder):
#     powershell -ExecutionPolicy Bypass -File tools\serve.ps1            # port 8080
#     powershell -ExecutionPolicy Bypass -File tools\serve.ps1 -Port 5500
# Then open http://localhost:8080/  — press Ctrl+C to stop.
#
# You can also just double-click index.html; the server is only needed by
# tools that cannot open local files directly.
# =============================================================================
param([int]$Port = 8080)

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$mime = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'; '.json' = 'application/json'
  '.webmanifest' = 'application/manifest+json'
  '.png'  = 'image/png'; '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'
  '.jpg'  = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.gif' = 'image/gif'
  '.webp' = 'image/webp'; '.avif' = 'image/avif'
  '.mp3'  = 'audio/mpeg'; '.wav' = 'audio/wav'; '.ogg' = 'audio/ogg'
  '.woff2' = 'font/woff2'; '.woff' = 'font/woff'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "FitQuest running at http://localhost:$Port/  (Ctrl+C to stop)"

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $response = $context.Response
    # One bad request must never stop the server, so each one is isolated.
    try {
      $path = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
      if ($path -eq '') { $path = 'index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $path))

      # Only serve files inside the project folder.
      $rootWithSep = $root.TrimEnd('\') + '\'
      if ($file.StartsWith($rootWithSep, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $file -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $ext = [IO.Path]::GetExtension($file).ToLower()
        $response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        $response.Headers.Add('Cache-Control', 'no-store')
        $response.ContentLength64 = $bytes.Length
        if ($context.Request.HttpMethod -ne 'HEAD') {
          $response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
      } else {
        $response.StatusCode = 404
      }
    } catch {
      Write-Warning "Request failed: $_"
    } finally {
      $response.Close()
    }
  }
} finally {
  $listener.Stop()
}
