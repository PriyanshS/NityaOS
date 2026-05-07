#!/bin/bash
# ═══════════════════════════════════════════════════════════════════
#  NityaOS — MySQL Auto-Installer & Setup Script (Linux / macOS)
#
#  What this script does:
#    1. Detects your OS (Ubuntu/Debian, RHEL/Fedora, macOS)
#    2. Checks if MySQL (or MariaDB) is already installed
#    3. Installs it if missing
#    4. Starts the MySQL service
#    5. Runs mysql_setup.sql to create the nityaos database & tables
#    6. Writes backend/.env with the credentials you supply
#
#  Usage:
#    chmod +x install_mysql.sh
#    ./install_mysql.sh
# ═══════════════════════════════════════════════════════════════════

set -e

# ── Colours ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

info()    { echo -e "${CYAN}[INFO]${RESET}  $*"; }
success() { echo -e "${GREEN}[OK]${RESET}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${RESET}  $*"; }
error()   { echo -e "${RED}[ERROR]${RESET} $*"; exit 1; }
section() { echo -e "\n${BOLD}━━━  $*  ━━━${RESET}"; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SQL_FILE="$SCRIPT_DIR/mysql_setup.sql"
ENV_FILE="$SCRIPT_DIR/.env"

# ── Banner ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}╔═══════════════════════════════════════════════╗${RESET}"
echo -e "${CYAN}║  🏥  NityaOS — MySQL Installer & Setup        ║${RESET}"
echo -e "${CYAN}╚═══════════════════════════════════════════════╝${RESET}"
echo ""

# ── 1. Detect OS ──────────────────────────────────────────────────────────────
section "Detecting Operating System"

OS=""
PKG=""
MYSQL_SERVICE=""

if [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
    info "Detected: macOS"
elif [ -f /etc/os-release ]; then
    . /etc/os-release
    case "$ID" in
        ubuntu|debian|linuxmint|pop)
            OS="debian"; PKG="apt"; MYSQL_SERVICE="mysql"
            info "Detected: $PRETTY_NAME (Debian/Ubuntu family)"
            ;;
        rhel|centos|fedora|rocky|almalinux|ol)
            OS="rhel"; PKG="dnf"; MYSQL_SERVICE="mysqld"
            info "Detected: $PRETTY_NAME (RHEL/Fedora family)"
            ;;
        arch|manjaro|endeavouros)
            OS="arch"; PKG="pacman"; MYSQL_SERVICE="mysqld"
            info "Detected: $PRETTY_NAME (Arch family)"
            ;;
        *)
            warn "Unknown distro '$ID'. Will try apt, then dnf, then pacman."
            OS="unknown"
            ;;
    esac
else
    error "Cannot determine OS. Please install MySQL manually from https://dev.mysql.com/downloads/"
fi

# ── 2. Check if MySQL / MariaDB is already installed ─────────────────────────
section "Checking for Existing MySQL / MariaDB"

MYSQL_CMD=""
if command -v mysql &>/dev/null; then
    MYSQL_CMD="mysql"
    MYSQL_VERSION=$(mysql --version 2>&1 | head -1)
    success "MySQL / MariaDB already installed: $MYSQL_VERSION"
elif command -v mariadb &>/dev/null; then
    MYSQL_CMD="mariadb"
    MYSQL_VERSION=$(mariadb --version 2>&1 | head -1)
    success "MariaDB already installed: $MYSQL_VERSION"
fi

# ── 3. Install if missing ─────────────────────────────────────────────────────
if [ -z "$MYSQL_CMD" ]; then
    section "Installing MySQL"

    case "$OS" in
        debian)
            info "Updating package index..."
            sudo apt-get update -qq
            info "Installing mysql-server..."
            sudo apt-get install -y mysql-server
            MYSQL_CMD="mysql"
            MYSQL_SERVICE="mysql"
            ;;
        rhel)
            info "Installing mysql-server..."
            sudo $PKG install -y mysql-server 2>/dev/null || \
                sudo $PKG install -y mariadb-server
            MYSQL_CMD="mysql"
            ;;
        arch)
            info "Installing mariadb..."
            sudo pacman -Sy --noconfirm mariadb
            sudo mysql_install_db --user=mysql --basedir=/usr --datadir=/var/lib/mysql
            MYSQL_CMD="mysql"
            ;;
        macos)
            if ! command -v brew &>/dev/null; then
                info "Homebrew not found. Installing Homebrew first..."
                /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
            fi
            info "Installing mysql via Homebrew..."
            brew install mysql
            MYSQL_CMD="mysql"
            MYSQL_SERVICE=""
            ;;
        *)
            # Try apt, then dnf, then pacman
            if command -v apt-get &>/dev/null; then
                sudo apt-get update -qq && sudo apt-get install -y mysql-server && MYSQL_CMD="mysql" && MYSQL_SERVICE="mysql"
            elif command -v dnf &>/dev/null; then
                sudo dnf install -y mysql-server && MYSQL_CMD="mysql" && MYSQL_SERVICE="mysqld"
            elif command -v pacman &>/dev/null; then
                sudo pacman -Sy --noconfirm mariadb && MYSQL_CMD="mysql" && MYSQL_SERVICE="mysqld"
            else
                error "No supported package manager found (apt / dnf / pacman / brew). Install MySQL manually from https://dev.mysql.com/downloads/"
            fi
            ;;
    esac

    if command -v mysql &>/dev/null || command -v mariadb &>/dev/null; then
        success "MySQL installed successfully!"
    else
        error "MySQL installation failed. Please install manually from https://dev.mysql.com/downloads/"
    fi
else
    info "Skipping installation — already present."
fi

# ── 4. Start MySQL service ────────────────────────────────────────────────────
section "Starting MySQL Service"

start_service() {
    local svc="$1"
    if command -v systemctl &>/dev/null; then
        sudo systemctl start "$svc"   2>/dev/null && \
        sudo systemctl enable "$svc"  2>/dev/null && \
        success "Service '$svc' started and enabled via systemctl." && return 0
    fi
    if command -v service &>/dev/null; then
        sudo service "$svc" start 2>/dev/null && \
        success "Service '$svc' started via service command." && return 0
    fi
    return 1
}

if [ "$OS" = "macos" ]; then
    brew services start mysql 2>/dev/null || true
    success "MySQL service started via Homebrew."
elif [ -n "$MYSQL_SERVICE" ]; then
    start_service "$MYSQL_SERVICE" || \
    start_service "mariadb"        || \
    warn "Could not start MySQL service automatically. Start it manually: sudo systemctl start mysql"
else
    # Try common service names
    start_service "mysql" || start_service "mysqld" || start_service "mariadb" || \
    warn "Could not start MySQL service automatically."
fi

# Brief wait for the service to be ready
sleep 2

# ── 5. Collect credentials ────────────────────────────────────────────────────
section "Database Configuration"

echo ""
echo -e "${YELLOW}Enter the MySQL root password to use for setup.${RESET}"
echo -e "${YELLOW}If you just installed MySQL and it has no root password yet, press Enter.${RESET}"
echo ""

read -rp "MySQL root password (leave blank if none): " -s ROOT_PASS
echo ""

# Test connection
info "Testing MySQL connection..."
if [ -z "$ROOT_PASS" ]; then
    MYSQL_AUTH="mysql -u root"
else
    MYSQL_AUTH="mysql -u root -p${ROOT_PASS}"
fi

# Try socket auth first (common on fresh Ubuntu/Debian installs)
if ! $MYSQL_AUTH -e "SELECT 1;" &>/dev/null; then
    info "Password auth failed — trying sudo socket auth..."
    if sudo mysql -e "SELECT 1;" &>/dev/null; then
        warn "MySQL requires sudo for root access (socket auth)."
        warn "We'll use 'sudo mysql' for the setup step."
        MYSQL_AUTH="sudo mysql"
        ROOT_PASS=""
    else
        error "Cannot connect to MySQL. Check your root password or MySQL service status."
    fi
fi
success "MySQL connection successful."

echo ""
echo -e "${YELLOW}Now set up the NityaOS application database credentials.${RESET}"
echo -e "${YELLOW}(These will be written to backend/.env and used by the FastAPI app.)${RESET}"
echo ""

read -rp "  App DB username  [default: nityaos_user]: " APP_USER
APP_USER="${APP_USER:-nityaos_user}"

while true; do
    read -rp "  App DB password  (required): " -s APP_PASS
    echo ""
    if [ -n "$APP_PASS" ]; then break; fi
    warn "Password cannot be empty. Try again."
done

read -rp "  Database name    [default: nityaos]: " DB_NAME
DB_NAME="${DB_NAME:-nityaos}"

read -rp "  MySQL host       [default: localhost]: " DB_HOST
DB_HOST="${DB_HOST:-localhost}"

read -rp "  MySQL port       [default: 3306]: " DB_PORT
DB_PORT="${DB_PORT:-3306}"

# ── 6. Run mysql_setup.sql ────────────────────────────────────────────────────
section "Creating Database & Tables"

if [ ! -f "$SQL_FILE" ]; then
    error "mysql_setup.sql not found at $SQL_FILE"
fi

# Patch the SQL file on-the-fly: replace placeholder user/password/db with user input
PATCHED_SQL=$(mktemp /tmp/nityaos_setup_XXXXXX.sql)
sed \
    -e "s/nityaos_user/${APP_USER}/g" \
    -e "s/StrongPassword123!/${APP_PASS}/g" \
    -e "s/CREATE DATABASE IF NOT EXISTS nityaos/CREATE DATABASE IF NOT EXISTS ${DB_NAME}/g" \
    -e "s/GRANT ALL PRIVILEGES ON nityaos\.\*/GRANT ALL PRIVILEGES ON ${DB_NAME}.*/g" \
    -e "s/^USE nityaos;/USE ${DB_NAME};/g" \
    "$SQL_FILE" > "$PATCHED_SQL"

info "Running mysql_setup.sql against MySQL..."
$MYSQL_AUTH < "$PATCHED_SQL"
rm -f "$PATCHED_SQL"
success "Database '${DB_NAME}' created with all tables, triggers and views."

# ── 7. Write .env ─────────────────────────────────────────────────────────────
section "Writing backend/.env"

cat > "$ENV_FILE" << ENVEOF
# NityaOS — Backend Environment Configuration
# Auto-generated by install_mysql.sh on $(date)

# MySQL / MariaDB connection
DB_HOST=${DB_HOST}
DB_PORT=${DB_PORT}
DB_USER=${APP_USER}
DB_PASSWORD=${APP_PASS}
DB_NAME=${DB_NAME}

# JWT secret — change this in production!
SECRET_KEY=nityaos-$(openssl rand -hex 16 2>/dev/null || echo "secret-key-change-me")

# Set to "true" to print all SQL queries in the console
SQL_ECHO=false
ENVEOF

success ".env written to $ENV_FILE"

# ── 8. Verify ─────────────────────────────────────────────────────────────────
section "Verification"

if [ -z "$ROOT_PASS" ] && [ "$MYSQL_AUTH" != "sudo mysql" ]; then
    VERIFY_CMD="mysql -u ${APP_USER} -p${APP_PASS} ${DB_NAME}"
else
    VERIFY_CMD="$MYSQL_AUTH ${DB_NAME}"
fi

TABLE_COUNT=$($MYSQL_AUTH -se "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null || echo "?")
info "Tables found in '${DB_NAME}': ${TABLE_COUNT}"

# ── Done ─────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════════╗${RESET}"
echo -e "${GREEN}║  ✅  MySQL setup complete!                            ║${RESET}"
echo -e "${GREEN}╠═══════════════════════════════════════════════════════╣${RESET}"
echo -e "${GREEN}║  Database : ${DB_NAME}$(printf '%*s' $((39 - ${#DB_NAME})) '')║${RESET}"
echo -e "${GREEN}║  User     : ${APP_USER}$(printf '%*s' $((39 - ${#APP_USER})) '')║${RESET}"
echo -e "${GREEN}║  Host     : ${DB_HOST}:${DB_PORT}$(printf '%*s' $((36 - ${#DB_HOST} - ${#DB_PORT})) '')║${RESET}"
echo -e "${GREEN}╠═══════════════════════════════════════════════════════╣${RESET}"
echo -e "${GREEN}║  Next step: run  ./start.sh  to launch the backend   ║${RESET}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════╝${RESET}"
echo ""
