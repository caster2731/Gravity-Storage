from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from scanner import scan_path
import os
import uvicorn

app = FastAPI()

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Storage Universe API is running"}

@app.get("/api/scan")
def scan_directory(path: str = "C:/"):
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Path not found")
    
    # Increase depth for more detail, keep it manageable
    # Depth 3 gives: Root -> Folder -> Subfolder -> Files/SubsubSummary
    data = scan_path(path, max_depth=3)
    return data

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
