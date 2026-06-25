import subprocess
import threading
import os
import sys
import time

def run_backend():
    print("Starting Backend...")
    backend_dir = os.path.join(os.path.dirname(__file__), "backend")
    # Check if models exist, if not train them
    if not os.path.exists(os.path.join(backend_dir, "best_model.pkl")):
        print("Initial model training...")
        subprocess.run([sys.executable, "ml_model.py"], cwd=backend_dir)
    
    subprocess.run([sys.executable, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"], cwd=backend_dir)

def run_frontend():
    print("Starting Frontend...")
    frontend_dir = os.path.join(os.path.dirname(__file__), "frontend")
    # Install dependencies if node_modules doesn't exist
    if not os.path.exists(os.path.join(frontend_dir, "node_modules")):
        print("Installing frontend dependencies...")
        subprocess.run(["npm", "install"], cwd=frontend_dir, shell=True)
    
    subprocess.run(["npm", "run", "dev"], cwd=frontend_dir, shell=True)

if __name__ == "__main__":
    # Start backend in a separate thread
    backend_thread = threading.Thread(target=run_backend)
    backend_thread.daemon = True
    backend_thread.start()
    
    # Wait a bit for backend to start
    time.sleep(5)
    
    # Start frontend in the main thread
    run_frontend()
