#!/bin/bash

# Commercial Property App - Mac Setup Script

echo "🏢 Setting up Rent Roll App..."

# 1. Check for Homebrew (Standard Mac Package Manager)
if ! command -v brew &> /dev/null; then
    echo "⚠️  Homebrew not found. We recommend installing it to manage Node.js."
    echo "   Visit https://brew.sh/ to install."
    # We continue, assuming user might have Node installed differently
else
    echo "✅ Homebrew detected."
fi

# 2. Check/Install Node.js
if ! command -v node &> /dev/null; then
    echo "📦 Node.js not found. Attempting to install via Homebrew..."
    if command -v brew &> /dev/null; then
        brew install node
    else
        echo "❌ Cannot automatically install Node.js. Please install it manually from https://nodejs.org/"
        exit 1
    fi
else
    echo "✅ Node.js is installed."
fi

# 3. Install Project Dependencies
echo "📥 Installing project dependencies..."
npm install

# 4. Database Setup
# Note: This requires a running PostgreSQL instance.
# If you don't have one, this step might fail.
if [ -f .env ]; then
    echo "🗄️  Pushing Database Schema..."
    npx prisma db push
else
    echo "⚠️  No .env file found. Creating default..."
    echo 'DATABASE_URL="postgresql://postgres:postgres@localhost:5432/rent_roll_app?schema=public"' > .env
    echo "🗄️  Pushing Database Schema (Ensure Postgres is running on localhost:5432)..."
    npx prisma db push
fi

# 5. Start the App
echo "🚀 Starting Command Center..."
npm run dev
