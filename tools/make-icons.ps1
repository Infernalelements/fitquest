# =============================================================================
# FitQuest — tools/make-icons.ps1
# -----------------------------------------------------------------------------
# Draws the placeholder app icons (gold dumbbell crest on a dark background)
# into assets/icons/. Uses Windows' built-in System.Drawing — no installs.
#
#     powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
#
# To use YOUR OWN art instead, skip this script and save PNGs with the same
# file names and sizes listed in $targets below (square images).
# =============================================================================
Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\assets\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# name, size in px, maskable (maskable icons keep the art inside the
# middle 80% because Android may crop them into a circle or squircle)
$targets = @(
  @{ Name = 'icon-192.png';          Size = 192; Maskable = $false },
  @{ Name = 'icon-512.png';          Size = 512; Maskable = $false },
  @{ Name = 'icon-maskable-512.png'; Size = 512; Maskable = $true  },
  @{ Name = 'apple-touch-icon.png';  Size = 180; Maskable = $true  }  # iOS adds its own rounded corners
)

function New-FitQuestIcon([int]$size, [bool]$maskable, [string]$path) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

  $bgDark = [System.Drawing.Color]::FromArgb(255, 15, 13, 20)
  $bgGlow = [System.Drawing.Color]::FromArgb(255, 52, 36, 82)
  $gold   = [System.Drawing.Color]::FromArgb(255, 245, 197, 66)
  $goldDk = [System.Drawing.Color]::FromArgb(255, 184, 134, 11)

  # Background: full square (maskable) or rounded-feeling circle glow.
  $g.Clear($bgDark)
  $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $glowPath.AddEllipse(0, 0, $size, $size)
  $glow = New-Object System.Drawing.Drawing2D.PathGradientBrush $glowPath
  $glow.CenterColor = $bgGlow
  $glow.SurroundColors = @($bgDark)
  $g.FillRectangle($glow, 0, 0, $size, $size)

  # Art area: maskable icons keep a safe margin.
  $pad = if ($maskable) { $size * 0.18 } else { $size * 0.08 }
  $art = $size - 2 * $pad

  # Gold ring
  $ringWidth = [Math]::Max(2, $art * 0.06)
  $ringPen = New-Object System.Drawing.Pen $gold, $ringWidth
  $inset = $ringWidth / 2
  $g.DrawEllipse($ringPen, $pad + $inset, $pad + $inset, $art - $ringWidth, $art - $ringWidth)

  # Dumbbell (bar + two plates per side), centred
  $cx = $size / 2; $cy = $size / 2
  $goldBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF 0, ($cy - $art * 0.25)),
    (New-Object System.Drawing.PointF 0, ($cy + $art * 0.25)),
    $gold, $goldDk)

  $barW = $art * 0.62; $barH = $art * 0.06
  $g.FillRectangle($goldBrush, $cx - $barW / 2, $cy - $barH / 2, $barW, $barH)

  foreach ($side in -1, 1) {
    # big inner plate
    $pW = $art * 0.09; $pH = $art * 0.40
    $px = $cx + $side * ($art * 0.20) - $pW / 2
    $g.FillRectangle($goldBrush, $px, $cy - $pH / 2, $pW, $pH)
    # smaller outer plate
    $sW = $art * 0.07; $sH = $art * 0.28
    $sx = $cx + $side * ($art * 0.29) - $sW / 2
    $g.FillRectangle($goldBrush, $sx, $cy - $sH / 2, $sW, $sH)
  }

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $ringPen.Dispose(); $goldBrush.Dispose(); $glow.Dispose(); $glowPath.Dispose()
}

foreach ($t in $targets) {
  $file = Join-Path $outDir $t.Name
  New-FitQuestIcon $t.Size $t.Maskable $file
  Write-Host "Created $file"
}
