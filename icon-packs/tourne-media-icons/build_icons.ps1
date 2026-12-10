# Builds Tourne's media icons from their 16 x 16 grids: ico\<name>.ico (16, 32, 48 and 256) and png\<size>\<name>.png.
# Every size is the 16 px drawing grown by a whole number, so the pixels stay sharp.
Add-Type -AssemblyName System.Drawing

function New-Grid {
    $g = @()
    for ($y = 0; $y -lt 16; $y++) { $g += , (New-Object 'int[]' 16) }
    return $g
}

function Set-Rect($g, $x0, $x1, $y0, $y1) {
    for ($y = $y0; $y -le $y1; $y++) {
        for ($x = $x0; $x -le $x1; $x++) {
            if ($y -ge 0 -and $y -lt 16 -and $x -ge 0 -and $x -lt 16) { $g[$y][$x] = 1 }
        }
    }
}

# tip at left edge of the box, vertical right edge
function Set-TriLeft($g, $x0, $w) {
    for ($y = 2; $y -le 13; $y++) {
        $h = if ($y -lt 8) { $y - 1 } else { 14 - $y }
        $start = $x0 + [math]::Round(($w - 1) * (6 - $h) / 6.0)
        Set-Rect $g $start ($x0 + $w - 1) $y $y
    }
}

# tip at right edge, vertical left edge
function Set-TriRight($g, $x0, $w) {
    for ($y = 2; $y -le 13; $y++) {
        $h = if ($y -lt 8) { $y - 1 } else { 14 - $y }
        $end = $x0 + [math]::Round(($w - 1) * $h / 6.0)
        Set-Rect $g $x0 $end $y $y
    }
}

function Get-PlayGrid  { $g = New-Grid; Set-TriRight $g 3 12; return $g }
function Get-PauseGrid { $g = New-Grid; Set-Rect $g 4 6 2 13; Set-Rect $g 9 11 2 13; return $g }
function Get-NextGrid  { $g = New-Grid; Set-TriRight $g 1 5; Set-TriRight $g 7 5; Set-Rect $g 13 14 2 13; return $g }
function Get-PrevGrid  { $g = New-Grid; Set-Rect $g 1 2 2 13; Set-TriLeft $g 4 5; Set-TriLeft $g 10 5; return $g }
function Get-StopGrid   { $g = New-Grid; Set-Rect $g 3 12 3 12; return $g }
# a loop: the top line turning down at its left and ending in an arrowhead pointing right; the bottom line turning up
# at its right and ending in an arrowhead pointing left
function Get-RepeatGrid {
    $g = New-Grid
    Set-Rect $g 2 11 4 5; Set-Rect $g 2 3 4 6
    Set-Rect $g 12 12 2 7; Set-Rect $g 13 13 3 6; Set-Rect $g 14 14 4 5
    Set-Rect $g 4 13 10 11; Set-Rect $g 12 13 9 11
    Set-Rect $g 3 3 8 13; Set-Rect $g 2 2 9 12; Set-Rect $g 1 1 10 11
    return $g
}

function Get-ShadeColor($hex) {
    $n = [Convert]::ToInt32($hex.Substring(1), 16)
    $r = ($n -shr 16) -band 255
    $gr = ($n -shr 8) -band 255
    $b = $n -band 255
    # mix toward the dark-teal ground (#121c21 = 18,28,33) for the 1px edge
    $mr = [math]::Round($r * 0.52 + 18 * 0.48)
    $mg = [math]::Round($gr * 0.52 + 28 * 0.48)
    $mb = [math]::Round($b * 0.52 + 33 * 0.48)
    return [System.Drawing.Color]::FromArgb(255, $mr, $mg, $mb)
}

function Get-BaseColor($hex) {
    $n = [Convert]::ToInt32($hex.Substring(1), 16)
    $r = ($n -shr 16) -band 255
    $gr = ($n -shr 8) -band 255
    $b = $n -band 255
    return [System.Drawing.Color]::FromArgb(255, $r, $gr, $b)
}

# Renders the 16x16 grid to a transparent 16x16 bitmap, with the 1px dark
# shaded edge on cells whose right or down neighbor is off -- mirrors the
# Component.paint() logic in Pixel Transport Icons.dc.html exactly.
function New-IconBitmap16($grid, $baseHex) {
    $base = Get-BaseColor $baseHex
    $dark = Get-ShadeColor $baseHex
    $bmp = New-Object System.Drawing.Bitmap 16, 16, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    for ($y = 0; $y -lt 16; $y++) {
        for ($x = 0; $x -lt 16; $x++) {
            if ($grid[$y][$x] -eq 0) {
                $bmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
                continue
            }
            $rightOpen = ($x -eq 15) -or ($grid[$y][$x + 1] -eq 0)
            $downOpen = ($y -eq 15) -or ($grid[$y + 1][$x] -eq 0)
            $col = if ($rightOpen -or $downOpen) { $dark } else { $base }
            $bmp.SetPixel($x, $y, $col)
        }
    }
    return $bmp
}

function New-ScaledBitmap($src16, $size) {
    $dst = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
    $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $g.DrawImage($src16, 0, 0, $size, $size)
    $g.Dispose()
    return $dst
}

function Save-Png($src16, $size, $outPath) {
    $scaled = New-ScaledBitmap $src16 $size
    $scaled.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $scaled.Dispose()
}

function Save-Ico($src16, $sizes, $outPath) {
    $pngBytesList = @()
    foreach ($size in $sizes) {
        $scaled = New-ScaledBitmap $src16 $size
        $ms = New-Object System.IO.MemoryStream
        $scaled.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
        $pngBytesList += , $ms.ToArray()
        $ms.Dispose()
        $scaled.Dispose()
    }

    $fs = New-Object System.IO.FileStream $outPath, ([System.IO.FileMode]::Create)
    $bw = New-Object System.IO.BinaryWriter $fs

    $count = $sizes.Count
    $bw.Write([UInt16]0)      # reserved
    $bw.Write([UInt16]1)      # type: icon
    $bw.Write([UInt16]$count) # image count

    $headerSize = 6
    $entrySize = 16
    $offset = $headerSize + ($entrySize * $count)

    for ($i = 0; $i -lt $count; $i++) {
        $size = $sizes[$i]
        $bytes = $pngBytesList[$i]
        $wByte = if ($size -ge 256) { 0 } else { $size }
        $hByte = if ($size -ge 256) { 0 } else { $size }
        $bw.Write([byte]$wByte)
        $bw.Write([byte]$hByte)
        $bw.Write([byte]0)     # color palette
        $bw.Write([byte]0)     # reserved
        $bw.Write([UInt16]1)   # color planes
        $bw.Write([UInt16]32)  # bits per pixel
        $bw.Write([UInt32]$bytes.Length)
        $bw.Write([UInt32]$offset)
        $offset += $bytes.Length
    }

    foreach ($bytes in $pngBytesList) {
        $bw.Write($bytes)
    }

    $bw.Flush()
    $bw.Close()
    $fs.Close()
}

$sizes = @(16, 32, 48, 256)
$outDir = Join-Path $PSScriptRoot 'ico'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$icons = @(
    @{ name = 'play';  grid = (Get-PlayGrid);  color = '#15ffa2' },
    @{ name = 'pause'; grid = (Get-PauseGrid); color = '#ff8f8f' },
    @{ name = 'prev';  grid = (Get-PrevGrid);  color = '#6ba6a0' },
    @{ name = 'next';  grid = (Get-NextGrid);  color = '#64aa89' },
    @{ name = 'stop';  grid = (Get-StopGrid);  color = '#a95d5d' },
    @{ name = 'repeat'; grid = (Get-RepeatGrid); color = '#6ba6a0' }
)

foreach ($icon in $icons) {
    $bmp16 = New-IconBitmap16 $icon.grid $icon.color
    $outPath = Join-Path $outDir "$($icon.name).ico"
    Save-Ico $bmp16 $sizes $outPath
    foreach ($size in $sizes) {
        $pngDir = Join-Path $PSScriptRoot "png\$size"
        New-Item -ItemType Directory -Force -Path $pngDir | Out-Null
        Save-Png $bmp16 $size (Join-Path $pngDir "$($icon.name).png")
    }
    $bmp16.Dispose()
    Write-Output "Wrote $outPath"
}
