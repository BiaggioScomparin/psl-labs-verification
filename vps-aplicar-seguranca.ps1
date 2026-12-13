# ==============================================================================
# PSL LABS - APLICAR BLINDAGEM DE SEGURANCA NO POSTGRESQL DA VPS
# ==============================================================================
# EXECUTE ESTE SCRIPT SOMENTE DEPOIS DE CONFIGURAR A SUPABASE_SERVICE_ROLE_KEY
# REAL NA VERCEL (NOS DOIS PROJETOS) E SUBIR OS CODIGOS NOVOS!
# ==============================================================================
$ErrorActionPreference = "Stop"

$IP = "184.107.176.201"
$sqlPath = "$PSScriptRoot\supabase\migration_hardening.sql"

if (-not (Test-Path $sqlPath)) {
    Write-Host "Arquivo migration_hardening.sql nao encontrado em: $sqlPath" -ForegroundColor Red
    exit 1
}

Write-Host "[1/2] Enviando migration_hardening.sql para a VPS ($IP)..." -ForegroundColor Yellow
scp -o StrictHostKeyChecking=accept-new "$sqlPath" "root@${IP}:/root/migration_hardening.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro ao enviar arquivo via SCP." -ForegroundColor Red
    exit 1
}

Write-Host "[2/2] Executando SQL de blindagem no container supabase-db..." -ForegroundColor Yellow
$remoteCmd = @'
docker exec -i supabase-db psql -v ON_ERROR_STOP=1 -U postgres -d postgres < /root/migration_hardening.sql && rm -f /root/migration_hardening.sql && echo "BLINDAGEM APLICADA COM SUCESSO!"
'@

ssh -o StrictHostKeyChecking=accept-new -t "root@${IP}" ($remoteCmd -replace "`r`n", "`n")
