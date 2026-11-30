@echo off
rem Atualiza a extensao Astronautica (carregada sem compactacao no Chrome).
rem Baixa a pasta extensao/ do ramo unificado do GitHub e copia por cima da pasta local.
rem Para trocar a pasta escolhida: rode  atualizar-extensao.bat /trocar
set "ASTRO_BAT=%~f0"
set "ASTRO_ARG=%~1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:ASTRO_BAT,[Text.Encoding]::UTF8); $i=$t.IndexOf('#'+'#PS#'+'#'); iex $t.Substring($i)"
echo.
pause
exit /b

##PS##
$ErrorActionPreference = 'Stop'
$zipUrl = 'https://codeload.github.com/brndutra/astronautica/zip/refs/heads/unificado'
$cfgDir = Join-Path $env:APPDATA 'Astronautica'
$cfg    = Join-Path $cfgDir 'pasta-da-extensao.txt'

function Versao($pasta) {
  $m = Join-Path $pasta 'manifest.json'
  if (Test-Path $m) { try { return (Get-Content $m -Raw -Encoding UTF8 | ConvertFrom-Json).version } catch {} }
  return $null
}

function EscolherPasta {
  Add-Type -AssemblyName System.Windows.Forms
  $d = New-Object System.Windows.Forms.FolderBrowserDialog
  $d.Description = 'Escolha a pasta da extensão Astronáutica (a que tem o manifest.json e foi carregada no Chrome)'
  $d.ShowNewFolderButton = $true
  if ($d.ShowDialog() -ne 'OK') { return $null }
  return $d.SelectedPath
}

function Main {
# 1. Pasta local: lembrada da última vez, ou perguntada agora
$pasta = $null
if ($env:ASTRO_ARG -ne '/trocar' -and (Test-Path $cfg)) { $pasta = (Get-Content $cfg -Raw -Encoding UTF8).Trim() }
if (-not $pasta -or -not (Test-Path $pasta)) {
  Write-Host 'Primeira vez (ou pasta não encontrada): escolha a pasta da extensão na janela que abriu.'
  $pasta = EscolherPasta
  if (-not $pasta) { Write-Host 'Nenhuma pasta escolhida. Nada foi alterado.'; return }
  if (-not (Test-Path (Join-Path $pasta 'manifest.json'))) {
    $r = Read-Host "Essa pasta não tem manifest.json. Usar mesmo assim? (s/n)"
    if ($r -notmatch '^[sS]') { Write-Host 'Cancelado. Nada foi alterado.'; return }
  }
  New-Item -ItemType Directory -Force -Path $cfgDir | Out-Null
  [IO.File]::WriteAllText($cfg, $pasta, (New-Object Text.UTF8Encoding $false))
  Write-Host "Pasta guardada: $pasta"
}
$antes = Versao $pasta
Write-Host "Pasta da extensão: $pasta"

# 2. Baixa o zip do ramo unificado
$tmp = Join-Path $env:TEMP ('astronautica-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $zip = Join-Path $tmp 'repo.zip'
  Write-Host 'Baixando a versão mais recente do GitHub...'
  $ProgressPreference = 'SilentlyContinue'
  Invoke-WebRequest -Uri $zipUrl -OutFile $zip -UseBasicParsing
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  $origem = Get-ChildItem $tmp -Directory | ForEach-Object { Join-Path $_.FullName 'extensao' } | Where-Object { Test-Path (Join-Path $_ 'manifest.json') } | Select-Object -First 1
  if (-not $origem) { throw 'Não achei a pasta extensao no zip baixado.' }

  # 3. Copia por cima (substitui o que veio do repo; não apaga nada que só existe na pasta local)
  $n = 0
  Get-ChildItem $origem -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($origem.Length).TrimStart('\','/')
    $dest = Join-Path $pasta $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    Copy-Item $_.FullName $dest -Force
    $n++
  }
  $depois = Versao $pasta
  Write-Host ''
  Write-Host "Pronto: $n arquivos atualizados." -ForegroundColor Green
  if ($antes -and $antes -ne $depois) { Write-Host "Versão: $antes -> $depois" } else { Write-Host "Versão: $depois" }
  Write-Host ''
  Write-Host 'Agora abra chrome://extensions e clique no botão de recarregar (seta circular) da Astronáutica.' -ForegroundColor Yellow
}
catch {
  Write-Host ''
  Write-Host ('Deu erro: ' + $_.Exception.Message) -ForegroundColor Red
  Write-Host 'Nada foi apagado. Confira a internet e rode de novo.'
}
finally {
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
}
Main
