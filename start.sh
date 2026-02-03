#!/bin/bash

echo "🚀 Starting MediResQ Application..."
echo ""

# Check MongoDB
if pgrep -x mongod > /dev/null; then
    echo "✅ MongoDB is running"
else
    echo "⚠️  Starting MongoDB..."
    mkdir -p ~/data/db
    /Users/akshatsrivastava/mongodb-macos-aarch64-8.0.11/bin/mongod --dbpath ~/data/db > /dev/null 2>&1 &
    sleep 2
    if pgrep -x mongod > /dev/null; then
        echo "✅ MongoDB started"
    else
        echo "❌ MongoDB failed to start. Please start manually:"
        echo "   /Users/akshatsrivastava/mongodb-macos-aarch64-8.0.11/bin/mongod --dbpath ~/data/db"
        exit 1
    fi
fi

# Start Backend
echo "🔧 Starting Backend..."
cd backend
source venv/bin/activate
python app.py > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..
sleep 3

if curl -s http://localhost:5002/ > /dev/null; then
    echo "✅ Backend is running on http://localhost:5002"
else
    echo "⚠️  Backend may still be starting. Check backend.log for details."
fi

# Start Frontend
echo "🎨 Starting Frontend..."
cd frontend
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
sleep 5

echo ""
echo "✨ Application started!"
echo ""
echo "📊 Services:"
echo "   Backend:  http://localhost:5002"
echo "   Frontend: http://localhost:3000"
echo ""
echo "📝 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""

