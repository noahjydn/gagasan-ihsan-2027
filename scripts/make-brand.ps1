Add-Type -AssemblyName System.Drawing
$assetFolder = Join-Path $PSScriptRoot '..\public\assets'
$emerald = [System.Drawing.ColorTranslator]::FromHtml('#103c33')
$gold = [System.Drawing.ColorTranslator]::FromHtml('#c4a46c')
$ivory = [System.Drawing.ColorTranslator]::FromHtml('#f8f6f0')
$goldBrush = [System.Drawing.SolidBrush]::new($gold)
$whiteBrush = [System.Drawing.SolidBrush]::new($ivory)
$pen = [System.Drawing.Pen]::new($gold, 2)
$graphic = [System.Drawing.Bitmap]::new(1200, 630)
$draw = [System.Drawing.Graphics]::FromImage($graphic)
try {
    $draw.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $draw.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $draw.Clear($emerald)
    $draw.DrawRectangle($pen, 32, 32, 1136, 566)
    $draw.DrawPolygon($pen, [System.Drawing.Point[]]@(
      [System.Drawing.Point]::new(965, 115), [System.Drawing.Point]::new(1128, 315),
      [System.Drawing.Point]::new(965, 515), [System.Drawing.Point]::new(802, 315)
    ))
    $name = [System.Drawing.Font]::new('Segoe UI', 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $title = [System.Drawing.Font]::new('Georgia', 110, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $year = [System.Drawing.Font]::new('Georgia', 69, [System.Drawing.FontStyle]::Italic, [System.Drawing.GraphicsUnit]::Pixel)
    $draw.DrawString('HAZRUL HAZIQ', $name, $goldBrush, 85, 116)
    $draw.DrawString('Gagasan', $title, $whiteBrush, 75, 165)
    $draw.DrawString('IHSAN', $title, $whiteBrush, 75, 286)
    $draw.DrawString('2027', $year, $goldBrush, 82, 419)
    $graphic.Save((Join-Path $assetFolder 'social-cover.png'), [System.Drawing.Imaging.ImageFormat]::Png)
}
finally {
    $draw.Dispose()
    $graphic.Dispose()
}
$icon = [System.Drawing.Bitmap]::new(64, 64)
$draw = [System.Drawing.Graphics]::FromImage($icon)
try {
    $draw.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $draw.Clear($emerald)
    $draw.DrawEllipse($pen, 7, 7, 50, 50)
    $draw.DrawString('i', [System.Drawing.Font]::new('Georgia', 35, [System.Drawing.FontStyle]::Italic, [System.Drawing.GraphicsUnit]::Pixel), $goldBrush, 22, 10)
    $icon.Save((Join-Path $assetFolder 'icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
}
finally {
    $draw.Dispose()
    $icon.Dispose()
    $pen.Dispose()
    $goldBrush.Dispose()
    $whiteBrush.Dispose()
}
