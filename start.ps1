# Start the local ski game server.
#   .\start.ps1 [resortDir] [port] [mpPort]
#   resortDir defaults to "wanlong", port defaults to 8850, mpPort defaults to 4331
$ErrorActionPreference = 'SilentlyContinue'
$dir    = if ($args.Count -ge 1 -and $args[0]) { $args[0] } else { 'wanlong' }
$port   = if ($args.Count -ge 2 -and $args[1]) { $args[1] } else { 8850 }
$mpPort = if ($args.Count -ge 3 -and $args[2]) { $args[2] } else { 4331 }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

function Find-Node {
  # 1) PATH
  $c = Get-Command node.exe -ErrorAction SilentlyContinue
  if ($c -and $c.Source) { return $c.Source }
  # 2) 常见安装位置
  $cands = @(
    "$env:ProgramFiles\nodejs\node.exe",
    "${env:ProgramFiles(x86)}\nodejs\node.exe",
    "$env:LOCALAPPDATA\Programs\nodejs\node.exe",
    "$env:APPDATA\npm\node.exe",
    "$env:USERPROFILE\scoop\apps\nodejs\current\node.exe",
    "C:\ProgramData\chocolatey\bin\node.exe"
  )
  foreach ($p in $cands) { if ($p -and (Test-Path $p)) { return $p } }
  # 3) 版本管理器 / Trae 自带（本机没有独立安装时靠这个）
  $globs = @(
    "$env:USERPROFILE\.trae-cn\binaries\node\versions\*\node.exe",
    "$env:USERPROFILE\AppData\Roaming\fnm\node-versions\*\installation\node.exe",
    "$env:USERPROFILE\.nvm\*\node.exe",
    "$env:USERPROFILE\AppData\Local\fnm_multishells\*\node.exe",
    "$env:USERPROFILE\.local\bin\node.exe"
  )
  foreach ($g in $globs) {
    $hit = Get-ChildItem -Path $g -ErrorAction SilentlyContinue |
      Sort-Object FullName -Descending | Select-Object -First 1
    if ($hit) { return $hit.FullName }
  }
  return $null
}

$node = Find-Node

if (-not $node) {
  Write-Host ""
  Write-Host "没找到 Node.js，无法启动本地服务器。" -ForegroundColor Yellow
  Write-Host "单人模式（真实模式 / 鱼雷 / 拥挤度）不需要服务器，正在直接打开页面……" -ForegroundColor Yellow
  Write-Host "（「一起滑」联机需要 Node.js：https://nodejs.org 安装后重试）" -ForegroundColor DarkGray
  Start-Process (Join-Path $here (Join-Path $dir 'index.html'))
  Start-Sleep -Seconds 1
  exit 1
}

Write-Host "Node: $node"

# 只结束自己上一次启动的实例（读 pid 文件），不按端口盲杀
$pidFile = Join-Path $here (Join-Path $dir 'server.pid')
if (Test-Path $pidFile) {
  $old = [int](Get-Content $pidFile -Raw)
  if ($old -and $old -ne $PID) {
    try { Stop-Process -Id $old -Force -ErrorAction Stop; Write-Host "Stopped previous instance $old" } catch {}
  }
  Remove-Item $pidFile -ErrorAction SilentlyContinue
}
foreach ($p in @($port, $mpPort)) {
  $held = (Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | Measure-Object).Count
  if ($held -gt 0) {
    Write-Host "端口 $p 已被其他程序占用，未做任何结束操作。" -ForegroundColor Yellow
    Write-Host "换端口启动： .\start.ps1 $dir $port $mpPort" -ForegroundColor Yellow
    exit 1
  }
}

$log = Join-Path $env:TEMP "hemu-ski-$dir.log"
$err = Join-Path $env:TEMP "hemu-ski-$dir.err.log"
Remove-Item $log, $err -ErrorAction SilentlyContinue

Start-Process -FilePath $node `
  -ArgumentList @('tools/server.js','--dir',$dir,'--port',$port,'--mp-port',$mpPort,'--open') `
  -WorkingDirectory $here -WindowStyle Hidden `
  -RedirectStandardOutput $log -RedirectStandardError $err

Start-Sleep -Milliseconds 400

# 轮询等待端口就绪（Windows 上 node 启动可能要 1~3 秒）
$up = $false
for ($i = 0; $i -lt 20; $i++) {
  if ((Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Measure-Object).Count -gt 0) {
    $up = $true; break
  }
  Start-Sleep -Milliseconds 300
}
if ($up) {
  Write-Host ""
  Write-Host "启动成功：  $dir   ->   http://127.0.0.1:$port" -ForegroundColor Green
  Write-Host "本地联机：  ws://127.0.0.1:$mpPort/hemu"
  Write-Host "关闭服务：  .\stop.ps1   或点游戏右上角「退出」"
} else {
  Write-Host "启动失败，日志如下（$log）：" -ForegroundColor Red
  Get-Content $log, $err -ErrorAction SilentlyContinue | Select-Object -Last 20
  exit 1
}
