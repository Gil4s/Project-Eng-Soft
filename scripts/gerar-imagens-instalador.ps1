# Gera as imagens do instalador NSIS (BMP 24 bits) a partir do ícone oficial do CosturaOS.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/gerar-imagens-instalador.ps1
param(
  [string]$OutputDir = "apps/desktop/src-tauri/windows/nsis",
  [string]$PreviewDir = ""
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path $root "apps/desktop/src-tauri/icons/128x128@2x.png"
$outDir = Join-Path $root $OutputDir

if (-not (Test-Path $logoPath)) {
  throw "Ícone base não encontrado em: $logoPath"
}

New-Item -ItemType Directory -Force -Path $outDir | Out-Null
if ($PreviewDir) {
  New-Item -ItemType Directory -Force -Path $PreviewDir | Out-Null
}

# Paleta oficial do CosturaOS (azul-marinho, verde-linha, verde-texto, papel claro).
$navy = [System.Drawing.Color]::FromArgb(36, 62, 106)       # #243E6A
$navyDeep = [System.Drawing.Color]::FromArgb(24, 43, 76)    # #182B4C
$green = [System.Drawing.Color]::FromArgb(153, 204, 51)     # #99CC33
$greenText = [System.Drawing.Color]::FromArgb(77, 122, 20)  # #4D7A14
$paper = [System.Drawing.Color]::FromArgb(251, 252, 248)    # #FBFCF8
$softSlate = [System.Drawing.Color]::FromArgb(207, 219, 236)
$mutedInk = [System.Drawing.Color]::FromArgb(95, 111, 134)

$logo = [System.Drawing.Image]::FromFile($logoPath)

function New-Canvas([int]$width, [int]$height) {
  $bitmap = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  return @($bitmap, $graphics)
}

function Save-Canvas($bitmap, $graphics, [string]$name) {
  $graphics.Dispose()
  $bitmap.Save((Join-Path $outDir "$name.bmp"), [System.Drawing.Imaging.ImageFormat]::Bmp)
  if ($PreviewDir) {
    $bitmap.Save((Join-Path $PreviewDir "$name.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  }
  $bitmap.Dispose()
}

$center = New-Object System.Drawing.StringFormat
$center.Alignment = [System.Drawing.StringAlignment]::Center

# 1. Lateral das telas de boas-vindas e conclusão: 164 x 314 (exigência do NSIS MUI2).
$bitmap, $graphics = New-Canvas 164 314
$gradRect = New-Object System.Drawing.Rectangle(0, 0, 164, 314)
$gradBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($gradRect, $navy, $navyDeep, 90.0)
$graphics.FillRectangle($gradBrush, $gradRect)
$gradBrush.Dispose()

# Faixa verde inferior da marca + linha fina de costura pontilhada.
$greenBrush = New-Object System.Drawing.SolidBrush($green)
$graphics.FillRectangle($greenBrush, 0, 304, 164, 10)
$stitchPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(95, 153, 204, 51), 1.5)
$stitchPen.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash
$graphics.DrawLine($stitchPen, 16, 258, 148, 258)
$stitchPen.Dispose()

# Medalhão claro suave destacando o ícone oficial do CosturaOS.
$haloBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(26, 255, 255, 255))
$graphics.FillEllipse($haloBrush, 24, 34, 116, 116)
$haloBrush.Dispose()
$graphics.DrawImage($logo, 36, 46, 92, 92)

$titleFont = New-Object System.Drawing.Font("Segoe UI Semibold", 17, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$subtitleFont = New-Object System.Drawing.Font("Segoe UI", 10.5, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$footerFont = New-Object System.Drawing.Font("Segoe UI", 9.5, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$paperBrush = New-Object System.Drawing.SolidBrush($paper)
$softBrush = New-Object System.Drawing.SolidBrush($softSlate)

$graphics.DrawString("CosturaOS", $titleFont, $paperBrush, (New-Object System.Drawing.RectangleF(0, 166, 164, 24)), $center)
$graphics.DrawString("Gestão de oficina", $subtitleFont, $greenBrush, (New-Object System.Drawing.RectangleF(0, 193, 164, 16)), $center)
$graphics.DrawString("Máquinas de costura`ne bordar", $subtitleFont, $softBrush, (New-Object System.Drawing.RectangleF(10, 214, 144, 32)), $center)
$graphics.DrawString("Aplicativo de balcão", $footerFont, $softBrush, (New-Object System.Drawing.RectangleF(0, 272, 164, 18)), $center)

$titleFont.Dispose()
$subtitleFont.Dispose()
$footerFont.Dispose()
$paperBrush.Dispose()
$softBrush.Dispose()
$greenBrush.Dispose()
Save-Canvas $bitmap $graphics "lateral"

# 2. Cabeçalho das telas internas e desinstalador: 150 x 57, fundo branco como o assistente Windows.
$bitmap, $graphics = New-Canvas 150 57
$graphics.Clear([System.Drawing.Color]::White)
$graphics.DrawImage($logo, 8, 7, 43, 43)

$brandFont = New-Object System.Drawing.Font("Segoe UI Semibold", 14, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$subHeaderFont = New-Object System.Drawing.Font("Segoe UI", 9.5, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$navyBrush = New-Object System.Drawing.SolidBrush($navy)
$greenTextBrush = New-Object System.Drawing.SolidBrush($greenText)
$mutedBrush = New-Object System.Drawing.SolidBrush($mutedInk)

$typographic = [System.Drawing.StringFormat]::GenericTypographic
$costuraWidth = $graphics.MeasureString("Costura", $brandFont, 200, $typographic).Width
$graphics.DrawString("Costura", $brandFont, $navyBrush, 58, 12, $typographic)
$graphics.DrawString("OS", $brandFont, $greenTextBrush, [float](58 + $costuraWidth), 12, $typographic)
$graphics.DrawString("Gestão de oficina", $subHeaderFont, $mutedBrush, 58, 31, $typographic)

$accentBrush = New-Object System.Drawing.SolidBrush($green)
$graphics.FillRectangle($accentBrush, 0, 54, 150, 3)

$brandFont.Dispose()
$subHeaderFont.Dispose()
$navyBrush.Dispose()
$greenTextBrush.Dispose()
$mutedBrush.Dispose()
$accentBrush.Dispose()
Save-Canvas $bitmap $graphics "cabecalho"

$logo.Dispose()
Write-Output "Imagens do instalador do CosturaOS geradas em $OutputDir."
