Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System;
public static class CompareViews {
 public static long[] Compare(byte[] a, byte[] b) {
    int max=0;long n=0,diff=0,above8=0;
    for(int i=0;i<a.Length;i+=4) {
       int d=0;
       for(int j=0;j<3;j++){
         int v=Math.Abs(a[i+j]-b[i+j]);
         d=Math.Max(v,d);diff+=v;
       }
       if(d>0)n++;
       if(d>8)above8++;
       max=Math.Max(d,max);
    }
    return new long[]{n,above8,max,diff};
 }
}
"@
function Get-FrameBytes($file){
   $bitmap = [System.Drawing.Bitmap]::new((Resolve-Path -LiteralPath $file).Path)
   $box = [System.Drawing.Rectangle]::new(0,0,$bitmap.Width,$bitmap.Height)
   $buffer = $bitmap.LockBits($box,[System.Drawing.Imaging.ImageLockMode]::ReadOnly,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
   $bytes = [byte[]]::new($buffer.Stride*$bitmap.Height)
   [System.Runtime.InteropServices.Marshal]::Copy($buffer.Scan0,$bytes,0,$bytes.Length)
   $bitmap.UnlockBits($buffer)
   $bitmap.Dispose()
   return ,$bytes
}
$dir = 'docs/evidence/phase-12c1/gallery'
$results= foreach ($id in 'river-walk','river-reverse','street-walk','street-reverse') {
  $a=Get-FrameBytes "$dir/$id-individual.jpg"
  foreach ($mode in 'instanced','static') {
    $b=Get-FrameBytes "$dir/$id-$mode.jpg"
    $values=[CompareViews]::Compare($a,$b)
    [ordered]@{view=$id; comparedWithA=$mode; changed=$values[0]; maxAbove8=$values[1]; peakChannel=$values[2]; meanByteDelta=($values[3]/(1600*900*3))}
  }
}
$results | ConvertTo-Json | Set-Content -Encoding utf8 "$dir/jpeg-comparison.json"
