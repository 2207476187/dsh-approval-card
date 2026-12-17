# Approval reminder: try a Windows Action Center toast first, fall back to a
# self-drawn corner card. Launched by rules\gate-bridge.mjs on ask/deny.
#
# Why the fallback exists:
#   DSH runs its tools under a restricted (Low integrity) token. In that token
#   CreateToastNotifier always fails with 0x80073D54 "The process has no package
#   identity", msg.exe returns Access denied, and HKCU\Software\Classes is not
#   writable - so a real toast can only be raised by a process outside the token.
#   A WinForms window + system sound still works, so that is the fallback.
#
# NOTE: keep this file pure ASCII. powershell.exe 5.1 reads BOM-less files as ANSI;
# localized text comes in through -Title / -Body (argv is UTF-16).
param(
  [string]$Title = 'DSH needs you',
  [string]$Body = '',
  [ValidateSet('default', 'reminder', 'alarm')]
  [string]$Sound = 'reminder',
  [switch]$CardOnly
)

$ErrorActionPreference = 'Stop'
$log = Join-Path $env:TEMP 'dsh-notify-error.log'

function Esc([string]$s) {
  if ($null -eq $s) { return '' }
  return $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;')
}

if ([string]::IsNullOrWhiteSpace($Body)) { $Body = 'An operation is waiting for your confirmation' }
if ($Body.Length -gt 400) { $Body = $Body.Substring(0, 397) + '...' }

function Show-Toast {
  $audio = switch ($Sound) {
    'alarm' { 'ms-winsoundevent:Notification.Looping.Alarm2' }
    'default' { 'ms-winsoundevent:Notification.Default' }
    default { 'ms-winsoundevent:Notification.Reminder' }
  }
  $xmlText = @"
<toast scenario="urgent" duration="long">
  <visual>
    <binding template="ToastGeneric">
      <text>$(Esc $Title)</text>
      <text>$(Esc $Body)</text>
      <text placement="attribution">DSH approval gate</text>
    </binding>
  </visual>
  <audio src="$audio" loop="false" />
</toast>
"@
  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
  $doc = New-Object Windows.Data.Xml.Dom.XmlDocument
  $doc.LoadXml($xmlText)
  $toast = New-Object Windows.UI.Notifications.ToastNotification $doc
  $aumid = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($aumid).Show($toast)
}

function Show-Card {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing

  $form = New-Object System.Windows.Forms.Form
  $form.FormBorderStyle = 'None'
  $form.StartPosition = 'Manual'
  $form.TopMost = $true
  $form.ShowInTaskbar = $false
  $form.BackColor = [System.Drawing.Color]::FromArgb(32, 32, 32)
  $form.Width = 400
  $form.Height = 128

  $wa = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  $form.Left = $wa.Right - $form.Width - 24
  $form.Top = $wa.Bottom - $form.Height - 24

  $lblTitle = New-Object System.Windows.Forms.Label
  $lblTitle.Text = $Title
  $lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(255, 200, 80)
  $lblTitle.Font = New-Object System.Drawing.Font('Microsoft YaHei UI', 12, [System.Drawing.FontStyle]::Bold)
  $lblTitle.AutoSize = $false
  $lblTitle.SetBounds(16, 14, 368, 26)
  $form.Controls.Add($lblTitle)

  $lblBody = New-Object System.Windows.Forms.Label
  $lblBody.Text = $Body
  $lblBody.ForeColor = [System.Drawing.Color]::FromArgb(230, 230, 230)
  $lblBody.Font = New-Object System.Drawing.Font('Microsoft YaHei UI', 9)
  $lblBody.AutoSize = $false
  $lblBody.SetBounds(16, 46, 368, 56)
  $form.Controls.Add($lblBody)

  $btn = New-Object System.Windows.Forms.Button
  $btn.Text = 'OK'
  $btn.SetBounds(320, 92, 64, 24)
  $form.Controls.Add($btn)

  $close = { $form.Close() }
  $btn.Add_Click($close)
  $lblTitle.Add_Click($close)
  $lblBody.Add_Click($close)

  try {
    $player = New-Object System.Media.SoundPlayer "$env:SystemRoot\Media\Windows Notify System Generic.wav"
    $player.Play()
  } catch {
    try { [System.Media.SystemSounds]::Exclamation.Play() } catch { }
  }

  $timer = New-Object System.Windows.Forms.Timer
  $timer.Interval = 8000
  $timer.Add_Tick({ $timer.Stop(); $form.Close() })
  $timer.Start()

  [void]$form.ShowDialog()
  $timer.Dispose()
  $form.Dispose()
}

$ok = $false
if (-not $CardOnly) {
  try {
    Show-Toast
    $ok = $true
    Start-Sleep -Milliseconds 600
  } catch {
    Add-Content -Path $log -Value ((Get-Date -Format 'HH:mm:ss') + ' toast: ' + $_.Exception.Message)
  }
}

if (-not $ok) {
  try { Show-Card } catch { Add-Content -Path $log -Value ((Get-Date -Format 'HH:mm:ss') + ' card: ' + $_.Exception.Message) }
}

exit 0
