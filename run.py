import subprocess
import sys
import time
from pathlib import Path

def main():
    root_dir = Path(__file__).parent
    backend_dir = root_dir / "backend"
    frontend_dir = root_dir / "frontend"
    
    print("=" * 70)
    print("Countdown Timer Application - Starting Backend...")
    print("=" * 70)
    
    print("\n Starting Backend Server (FastAPI on port 8000)...")
    print("   → API: http://localhost:8000")
    print("   → Docs: http://localhost:8000/docs")
    
    try:
        backend_process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "server:app", "--port", "8000", "--reload"],
            cwd=str(backend_dir)
        )
        
        print("\n Backend started successfully!")
        
    except Exception as e:
        print(f"\n Error starting backend: {e}")
        sys.exit(1)
    
    time.sleep(2)
    
    print("\n" + "=" * 70)
    print(" To start Frontend Server in a NEW terminal window:")
    print("=" * 70)
    print(f"\n   cd {frontend_dir}")
    print("   npm start")
    print("\n   → Frontend will run on http://localhost:3000")
    print("=" * 70)
    print("\n Then open your browser:")
    print("   Frontend: http://localhost:3000")
    print("   Backend API Docs: http://localhost:8000/docs")
    print("\n Press Ctrl+C to stop the backend server")
    print("=" * 70 + "\n")
    
    try:
        backend_process.wait()
    except KeyboardInterrupt:
        print("\n\n Shutting down backend server...")
        backend_process.terminate()
        try:
            backend_process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            backend_process.kill()
        print("Backend stopped")
        sys.exit(0)

if __name__ == "__main__":
    main()
