#!/usr/bin/env bash
# EC2에서 실행: 환경 파일을 읽어 JAR를 백그라운드로 띄웁니다. (SSH를 닫아도 계속 실행)
set -euo pipefail

APP_JAR="${HOME}/movie-app.jar"
ENV_FILE="${HOME}/movie-app.env"
LOG_FILE="${HOME}/movie-app.log"

# 이미 떠 있는 앱이 있으면 먼저 내립니다.
if pgrep -f "java -jar ${APP_JAR}" > /dev/null; then
  pkill -f "java -jar ${APP_JAR}"
  sleep 3
fi

set -a
source "${ENV_FILE}"
set +a

nohup java -jar "${APP_JAR}" > "${LOG_FILE}" 2>&1 &
echo "started (pid $!). 로그 확인: tail -n 50 ${LOG_FILE}"
