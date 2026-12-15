#Requires -Version 7.0
# Private study only. All image output stays in the ignored verification area.
# Preserve the original pixel orientation. Tile 1 is the right-hand end.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$source = Join-Path $root 'research-data/qingming-riverside/npm-original'
$target = Join-Path $root '.review-output/phase-12c4a/artwork'
$reference = Join-Path $root 'docs/research/qingming-riverside/phase-12c4a-tiles.json'
$manifest = Get-Content -Raw -LiteralPath $reference -Encoding utf8 | ConvertFrom-Json
if ($manifest.tiles.Count -ne 22) { throw 'Expected exactly 22 source records.' }
$artWidth = $manifest.width
$artHeight = $manifest.height
$tileDir = Join-Path $target 'tiles'
New-Item -ItemType Directory -Path $tileDir -Force | Out-Null
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$parameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
$parameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality,[long]92)
$attributes = [System.Drawing.Imaging.ImageAttributes]::new()
$attributes.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)

# Compare all widths from 1 to 512 on 63 scan lines after decoding.
# This tests horizontal overlap at zero vertical displacement.
if (-not ('ScrollStrips' -as [type])) {
Add-Type -TypeDefinition @'
using System;
public static class ScrollStrips {
    public static int[,] Edge(byte[] bgr,int width,int stride,bool left) {
        int[,] a=new int[63,512];
        for(int j=0;j<63;j++) for(int i=0;i<512;i++) {
            int p=(24+32*j)*stride+3*(left?i:width-512+i);
            a[j,i]=(bgr[p]*19+bgr[p+1]*183+bgr[p+2]*54+128)>>8;
        }
        return a;
    }
    public static double[] Compare(int[,] west,int[,] east) {
        double[] costs=new double[512];
        for(int k=1;k<=512;k++) {
            long sum=0;
            for(int j=0;j<63;j++) for(int i=0;i<k;i++)
                sum+=Math.Abs(west[j,512-k+i]-east[j,i]);
            costs[k-1]=Math.Round(sum/(63.0*k),4);
        }
        return costs;
    }
}
'@
}

function Write-Preview([System.Drawing.Bitmap]$picture, [string]$path) {
    $picture.Save($path,$encoder,$parameters)
    [ordered]@{
        width=$picture.Width
        height=$picture.Height
        bytes=(Get-Item -LiteralPath $path).Length
        sha256=(Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
    }
}

function Copy-Region($image, $x, $width, $canvas, $dx, $end) {
    $g = [System.Drawing.Graphics]::FromImage($canvas)
    try {
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
        $area = [System.Drawing.Rectangle]::new($dx,0,($end-$dx),$canvas.Height)
        $g.DrawImage($image,$area,[int]$x,0,[int]$width,$image.Height,[System.Drawing.GraphicsUnit]::Pixel,$attributes)
    } finally { $g.Dispose() }
}

$canvases = foreach ($width in 2048,4096,8192) {
    [System.Drawing.Bitmap]::new($width,[int][Math]::Round($width*$artHeight/$artWidth))
}
$edges = @{}
$previews = @()
$endX = $artWidth
try {
    foreach ($tile in $manifest.tiles) {
        $n = [int]$tile.id
        $file = Join-Path $source "img3_$n.jpg"
        if ((Get-Item -LiteralPath $file).Length -ne $tile.bytes -or
            (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $tile.sha256) { throw "Unexpected tile $n" }
        $image = [System.Drawing.Bitmap]::new($file)
        try {
            if ($image.RawFormat.Guid -ne [System.Drawing.Imaging.ImageFormat]::Jpeg.Guid -or
                $image.Width -ne $tile.width -or $image.Height -ne $artHeight -or
                $image.PropertyIdList -contains 274) { throw "Unexpected dimensions, format or EXIF rotation for $n" }
            $width = $tile.x1-$tile.x0
            $startX = $endX-$width
            if ($tile.screenX -ne $startX -or $tile.x0 -lt 0 -or $tile.x1 -gt $tile.width -or $width -le 0) {
                throw "Broken interval for $n"
            }
            foreach ($canvas in $canvases) {
                $dx = [int][Math]::Round($startX*$canvas.Width/$artWidth)
                $end = [int][Math]::Round($endX*$canvas.Width/$artWidth)
                Copy-Region $image $tile.x0 $width $canvas $dx $end
            }
            $endX = $startX
            $mini = [System.Drawing.Bitmap]::new(1500,[int][Math]::Round(1500*$image.Height/$image.Width))
            try {
                Copy-Region $image 0 $image.Width $mini 0 $mini.Width
                $previews += Write-Preview $mini (Join-Path $tileDir ('{0:D2}.jpg' -f $n))
            } finally { $mini.Dispose() }
            $area = [System.Drawing.Rectangle]::new(0,0,$image.Width,$image.Height)
            $lock = $image.LockBits($area,[System.Drawing.Imaging.ImageLockMode]::ReadOnly,[System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
            try {
                $bytes = [byte[]]::new($lock.Stride*$image.Height)
                [Runtime.InteropServices.Marshal]::Copy($lock.Scan0,$bytes,0,$bytes.Length)
                $edges[$n] = @{
                    west=[ScrollStrips]::Edge($bytes,$image.Width,$lock.Stride,$true)
                    east=[ScrollStrips]::Edge($bytes,$image.Width,$lock.Stride,$false)
                }
            } finally { $image.UnlockBits($lock) }
        } finally { $image.Dispose() }
    }
    if ($endX -ne 0) { throw 'Incorrect coverage.' }
    $results = foreach ($canvas in $canvases) {
        Write-Preview $canvas (Join-Path $target "$($canvas.Width).jpg")
    }
    $seams = foreach ($n in 1..21) {
        $costs = [ScrollStrips]::Compare($edges[$n+1].east,$edges[$n].west)
        $best = ($costs | Measure-Object -Minimum).Minimum
        $wide = ($costs[15..511] | Measure-Object -Minimum).Minimum
        [ordered]@{
            left=$n+1
            right=$n
            edgeMae=$costs[0]
            bestWidth=1+[Array]::IndexOf($costs,$best)
            bestMae=$best
            bestWidth16Plus=1+[Array]::IndexOf($costs,$wide,15)
            bestMae16Plus=$wide
        }
    }
    [ordered]@{sizes=$results; tiles=$previews; seams=$seams} | ConvertTo-Json -Depth 5 |
        Set-Content -LiteralPath (Join-Path $target 'measurements.json') -Encoding utf8
    $results | ForEach-Object { Write-Output "$($_.width) x $($_.height) px · $($_.bytes) B · $($_.sha256)" }
} finally {
    foreach ($canvas in $canvases) { $canvas.Dispose() }
    $attributes.Dispose()
    $parameters.Dispose()
}
