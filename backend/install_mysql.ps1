# ═══════════════════════════════════════════════════════════════════
#  NityaOS — MySQL Auto-Installer & Setup Script (Windows)
#
#  What this script does:
#    1. Checks if MySQL is already installed (PATH + registry + services)
#    2. If missing — downloads MySQL 8.4 LTS installer and runs it silently
#    3. Starts the MySQL80 Windows service
#    4. Runs mysql_setup.sql to create the nityaos database & tables
#    5. Writes backend/.env with your credentials
#
#  Run in PowerShell as Administrator:
#    Set-ExecutionPolicy RemoteSigned -Scope Process
#    .\install_mysql.ps1
# ═══════════════════════════════════════════════════════════════════

param(
    [string]$RootPassword = "",
    [string]$AppUser      = "nityaos_user",
    [string]$AppPassword  = "",
    [string]$DbName       = "nityaos",
    [string]$DbHost       = "localhost",
    [string]$DbPort       = "3306"
)

$ErrorActionPreference = "Stop"

# ── Colours ──────────────────────────────────────────────────────────────────
function Write-Info    { param($m) Write-Host "[INFO]  $m" -ForegroundColor Cyan    }
function Write-Success { param($m) Write-Host "[OK]    $m" -ForegroundColor Green   }
function Write-Warn    { param($m) Write-Host "[WARN]  $m" -ForegroundColor Yellow  }
function Write-Err     { param($m) Write-Host "[ERROR] $m" -ForegroundColor Red; exit 1 }
function Write-Section { param($m) Write-Host "`n━━━  $m  ━━━" -ForegroundColor White }

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SqlFile   = Join-Path $ScriptDir "mysql_setup.sql"
$EnvFile   = Join-Path $ScriptDir ".env"

# ── Banner ────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "╔═══════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  🏥  NityaOS — MySQL Installer & Setup        ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# ── 1. Check if MySQL is already installed ────────────────────────────────────
Write-Section "Checking for Existing MySQL Installation"

$MysqlExe = $null
$MysqlFound = $false

# Check 1: PATH
try {
    $ver = & mysql --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Success "MySQL found in PATH: $ver"
        $MysqlExe = "mysql"
        $MysqlFound = $true
    }
} catch {}

# Check 2: Common install paths
if (-not $MysqlFound) {
    $SearchPaths = @(
        "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 8.2\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 8.1\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
        "C:\Program Files\MariaDB 11.4\bin\mysql.exe",
        "C:\Program Files\MariaDB 11.3\bin\mysql.exe",
        "C:\Program Files\MariaDB 10.11\bin\mysql.exe",
        "C:\xampp\mysql\bin\mysql.exe",
        "C:\wamp64\bin\mysql\mysql8.0.31\bin\mysql.exe"
    )
    foreach ($path in $SearchPaths) {
        if (Test-Path $path) {
            Write-Success "MySQL found at: $path"
            $MysqlExe = $path
            $MysqlFound = $true
            # Add to session PATH
            $binDir = Split-Path $path
            $env:PATH = "$binDir;$env:PATH"
            break
        }
    }
}

# Check 3: Windows service
if (-not $MysqlFound) {
    $svcNames = @("MySQL80","MySQL84","MySQL","MariaDB")
    foreach ($svc in $svcNames) {
        $s = Get-Service -Name $svc -ErrorAction SilentlyContinue
        if ($s) {
            Write-Warn "MySQL service '$svc' found but mysql.exe not in PATH."
            Write-Warn "Please add MySQL's bin directory to your PATH, then re-run."
            $MysqlFound = $true  # service exists, just PATH issue
        }
    }
}

# ── 2. Install MySQL if not found ─────────────────────────────────────────────
if (-not $MysqlFound) {
    Write-Section "MySQL Not Found — Installing MySQL 8.4 LTS"
    Write-Info "Downloading MySQL 8.4 LTS MSI installer (~50 MB)..."

    $InstallerUrl  = "https://dev.mysql.com/get/Downloads/MySQL-8.4/mysql-8.4.0-winx64.msi"
    $InstallerPath = "$env:TEMP\mysql-8.4-installer.msi"

    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $wc = New-Object System.Net.WebClient
        $wc.DownloadFile($InstallerUrl, $InstallerPath)
        Write-Success "Download complete: $InstallerPath"
    } catch {
        Write-Err "Download failed: $_`nPlease download MySQL manually from https://dev.mysql.com/downloads/mysql/"
    }

    Write-Info "Running silent install (this may take 1-2 minutes)..."

    # Prompt for root password before silent install
    Write-Host ""
    Write-Host "  Set the MySQL root password for this installation:" -ForegroundColor Yellow
    do {
        $secPwd = Read-Host "  Root password" -AsSecureString
        $RootPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPwd))
        if ($RootPassword.Length -lt 8) { Write-Warn "Password must be at least 8 characters." }
    } while ($RootPassword.Length -lt 8)

    $msiArgs = @(
        "/i", $InstallerPath,
        "/qn",
        "/log", "$env:TEMP\mysql_install.log",
        "INSTALLDIR=`"C:\Program Files\MySQL\MySQL Server 8.4`"",
        "DATADIR=`"C:\ProgramData\MySQL\MySQL Server 8.4\Data`"",
        "MYSQL_ROOT_PASSWORD=`"$RootPassword`"",
        "SERVICENAME=MySQL84",
        "ADDLOCAL=Server"
    )

    $proc = Start-Process msiexec.exe -ArgumentList $msiArgs -Wait -PassThru
    if ($proc.ExitCode -ne 0) {
        Write-Err "MySQL installation failed (exit code $($proc.ExitCode)).`nCheck log: $env:TEMP\mysql_install.log"
    }

    # Update PATH for this session
    $NewBin = "C:\Program Files\MySQL\MySQL Server 8.4\bin"
    $env:PATH = "$NewBin;$env:PATH"
    $MysqlExe = "$NewBin\mysql.exe"

    # Persist PATH for future sessions (machine-level)
    try {
        $CurrentPath = [Environment]::GetEnvironmentVariable("PATH","Machine")
        if ($CurrentPath -notlike "*MySQL Server 8.4*") {
            [Environment]::SetEnvironmentVariable("PATH","$CurrentPath;$NewBin","Machine")
            Write-Info "Added MySQL bin to system PATH permanently."
        }
    } catch {
        Write-Warn "Could not update system PATH automatically. Add '$NewBin' manually."
    }

    Write-Success "MySQL 8.4 installed."
    Remove-Item $InstallerPath -ErrorAction SilentlyContinue
}

# ── 3. Ensure service is running ──────────────────────────────────────────────
Write-Section "Starting MySQL Service"

$SvcNames = @("MySQL84","MySQL80","MySQL","MariaDB")
$StartedSvc = $null
foreach ($svc in $SvcNames) {
    $s = Get-Service -Name $svc -ErrorAction SilentlyContinue
    if ($s) {
        if ($s.Status -ne "Running") {
            Write-Info "Starting service '$svc'..."
            Start-Service $svc -ErrorAction SilentlyContinue
            Start-Sleep 3
        }
        $s = Get-Service -Name $svc -ErrorAction SilentlyContinue
        if ($s.Status -eq "Running") {
            Write-Success "Service '$svc' is running."
            $StartedSvc = $svc
            break
        }
    }
}
if (-not $StartedSvc) {
    Write-Warn "Could not confirm a MySQL service is running. Attempting to continue anyway."
}

Start-Sleep 2

# ── 4. Collect credentials (if not passed as params) ─────────────────────────
Write-Section "Database Configuration"

if (-not $RootPassword) {
    Write-Host ""
    Write-Host "  Enter the MySQL root password." -ForegroundColor Yellow
    Write-Host "  (If this is a fresh install with the password you just set, enter it now.)" -ForegroundColor Yellow
    $secPwd = Read-Host "  MySQL root password" -AsSecureString
    $RootPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPwd))
}

if (-not $AppPassword) {
    Write-Host ""
    Write-Host "  Set a password for the NityaOS app database user ($AppUser):" -ForegroundColor Yellow
    do {
        $secApp = Read-Host "  App DB password" -AsSecureString
        $AppPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secApp))
        if ($AppPassword.Length -lt 6) { Write-Warn "Password must be at least 6 characters." }
    } while ($AppPassword.Length -lt 6)
}

Write-Host ""
Write-Info "Using: DB=$DbName  User=$AppUser  Host=${DbHost}:${DbPort}"

# ── 5. Test root connection ───────────────────────────────────────────────────
Write-Section "Testing MySQL Connection"

$TestResult = & mysql -u root "-p$RootPassword" -e "SELECT 'connected';" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Err "Cannot connect to MySQL as root.`nError: $TestResult`nCheck your root password and ensure MySQL is running."
}
Write-Success "Connected to MySQL as root."

# ── 6. Run setup SQL ──────────────────────────────────────────────────────────
Write-Section "Creating Database, Tables, Triggers & Views"

if (-not (Test-Path $SqlFile)) {
    Write-Err "mysql_setup.sql not found at: $SqlFile"
}

# Patch placeholders in SQL
$SqlContent = Get-Content $SqlFile -Raw
$SqlContent = $SqlContent `
    -replace "nityaos_user",         $AppUser    `
    -replace "StrongPassword123!",   $AppPassword `
    -replace "(?m)^USE nityaos;",    "USE ${DbName};" `
    -replace "CREATE DATABASE IF NOT EXISTS nityaos", "CREATE DATABASE IF NOT EXISTS ${DbName}" `
    -replace "GRANT ALL PRIVILEGES ON nityaos\.\*",   "GRANT ALL PRIVILEGES ON ${DbName}.*"

$TempSql = "$env:TEMP\nityaos_setup.sql"
$SqlContent | Set-Content $TempSql -Encoding UTF8

& mysql -u root "-p$RootPassword" < $TempSql
if ($LASTEXITCODE -ne 0) {
    Write-Err "Failed to execute mysql_setup.sql. See errors above."
}

Remove-Item $TempSql -ErrorAction SilentlyContinue
Write-Success "Database '${DbName}' created with all tables, triggers and views."

# ── 7. Write .env ─────────────────────────────────────────────────────────────
Write-Section "Writing backend\.env"

$SecretKey = "nityaos-" + (-join ((48..57) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_}))

$EnvContent = @"
# NityaOS — Backend Environment Configuration
# Auto-generated by install_mysql.ps1 on $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

# MySQL / MariaDB connection
DB_HOST=$DbHost
DB_PORT=$DbPort
DB_USER=$AppUser
DB_PASSWORD=$AppPassword
DB_NAME=$DbName

# JWT secret — change this in production!
SECRET_KEY=$SecretKey

# Set to "true" to print all SQL queries in the console
SQL_ECHO=false
"@

$EnvContent | Set-Content $EnvFile -Encoding UTF8
Write-Success ".env written to $EnvFile"

# ── 8. Verify table count ─────────────────────────────────────────────────────
Write-Section "Verification"

$TableCount = & mysql -u root "-p$RootPassword" -se `
    "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DbName}';" 2>$null
Write-Info "Tables found in '${DbName}': $TableCount"

# ── Done ──────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  ✅  MySQL setup complete!                            ║" -ForegroundColor Green
Write-Host "╠═══════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  Database : $DbName$((" " * (39 - $DbName.Length)))║" -ForegroundColor Green
Write-Host "║  User     : $AppUser$((" " * (39 - $AppUser.Length)))║" -ForegroundColor Green
Write-Host "║  Host     : ${DbHost}:${DbPort}$((" " * (36 - $DbHost.Length - $DbPort.Length)))║" -ForegroundColor Green
Write-Host "╠═══════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  Next step: run  .\start.bat  to launch the backend  ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
