#!/bin/bash
# Production start script for Render

# Wait for MongoDB to be ready (if using MongoDB service)
# sleep 5

# Start Gunicorn
exec gunicorn app:app \
    --bind 0.0.0.0:${PORT:-5002} \
    --workers ${WORKERS:-2} \
    --timeout 120 \
    --access-logfile - \
    --error-logfile - \
    --log-level info

