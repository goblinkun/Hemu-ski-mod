# Stop the local ski game server (and clean anything left on the ports).
#   .\stop.ps1 [resortDir] [port] [mpPort]
$ErrorActionPreference = 'SilentlyContinue'
$dir    = if ($args.Count -ge 1 -and $args[0]) { $args[0] } else { 'wanlong' }
$port   = if ($args.Count -ge 2 -and $args[1]) { $args[1] } else { 8850 }
$mpPort = if ($args.Count -ge 3 -and $args[2]) { $args[2] } else { 4331 }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

$pidFile = Join-Path $here (Join-Path $dir 'server.pid')
if (Test-Path $pidFile) {
  $p = [int](Get-Content $pidFile -Raw)
  try { Stop-Process -Id $p -Force -ErrorAction Stop; Write-Host "Stopped server process $p" }
  catch { Write-Host "Process $p was not running" }
  Remove-Item $pidFile -ErrorAction SilentlyContinue
}

# fallback: 只清理确实是本项目 server.js 的监听进程，避免误杀其他任务
foreach ($p in @($port, $mpPort)) {
  Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue |
    ForEach-Object {
      $procId = $_.OwningProcess
      $cmd = (Get-CimInstance Win32_Process -Filter "ProcessId = $procId" -ErrorAction SilentlyContinue).CommandLine
      if ($cmd -and $cmd -match 'tools[\\/]server\.js') {
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        Write-Host "Freed port $p from PID $procId"
      } else {
        Write-Host "Port $p is held by PID $procId (not this project), left untouched"
      }
    }
}
Write-Host "Ports $port / $mpPort are clear."
