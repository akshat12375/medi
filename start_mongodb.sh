#!/bin/bash

# Script to start MongoDB with proper permissions
# This creates a new database directory owned by the current user

DB_PATH="$HOME/mongodb_data"

echo "🔧 Setting up MongoDB database directory..."
mkdir -p "$DB_PATH"

echo "🚀 Starting MongoDB..."
/Users/akshatsrivastava/mongodb-macos-aarch64-8.0.11/bin/mongod --dbpath "$DB_PATH"

