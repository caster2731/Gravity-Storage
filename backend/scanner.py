import os
import math
from typing import Dict, Any, List

def get_size(path: str) -> int:
    try:
        total_size = 0
        for dirpath, _, filenames in os.walk(path):
            for f in filenames:
                fp = os.path.join(dirpath, f)
                # skip if it is symbolic link
                if not os.path.islink(fp):
                    total_size += os.path.getsize(fp)
        return total_size
    except Exception:
        return 0

def get_category_color(ext: str) -> str:
    ext = ext.lower()
    if ext in ['.mp4', '.mkv', '.avi', '.mov']:
        return '#ff5555' # Red - Video
    elif ext in ['.jpg', '.jpeg', '.png', '.gif', '.webp']:
        return '#50fa7b' # Green - Image
    elif ext in ['.mp3', '.wav', '.flac', '.aac']:
        return '#f1fa8c' # Yellow - Audio
    elif ext in ['.zip', '.rar', '.7z', '.tar', '.gz']:
        return '#bd93f9' # Purple - Archive
    elif ext in ['.exe', '.msi', '.bat', '.sh']:
        return '#ff79c6' # Pink - Executable
    elif ext in ['.py', '.js', '.ts', '.html', '.css', '.json', '.cpp', '.c', '.h', '.java']:
        return '#8be9fd' # Cyan - Code
    else:
        return '#6272a4' # Blueish Grey - Other

def scan_path(path: str, max_depth: int = 2, current_depth: int = 0) -> Dict[str, Any]:
    """
    Recursively scans the directory. 
    Limited depth for performance on the first pass, 
    but for a visualizer we might want the full tree.
    Let's try a hybrid approach: Detailed scan but structured for rendering.
    """
    name = os.path.basename(path)
    if name == '': name = path
    
    node = {
        "name": name,
        "path": path,
        "type": "directory",
        "size": 0,
        "children": []
    }

    try:
        # Get immediate children
        with os.scandir(path) as it:
            for entry in it:
                if entry.is_file():
                    try:
                        size = entry.stat().st_size
                        ext = os.path.splitext(entry.name)[1]
                        node["children"].append({
                            "name": entry.name,
                            "path": entry.path,
                            "type": "file",
                            "size": size,
                            "category": get_category_color(ext)
                        })
                        node["size"] += size
                    except Exception:
                        pass
                elif entry.is_dir():
                    # Decide whether to recurse
                    # For a truly "universe" feel, we might want to go deep, 
                    # but simple recursion can be slow for C: drive.
                    # Let's go relatively deep but safe.
                    if current_depth < max_depth:
                        child_node = scan_path(entry.path, max_depth, current_depth + 1)
                        node["children"].append(child_node)
                        node["size"] += child_node["size"]
                    else:
                        # At max depth, just sum up the size without detailing children
                        # actually recalculate size properly if we stop recursion
                        child_size = get_size(entry.path)
                        node["children"].append({
                            "name": entry.name,
                            "path": entry.path,
                            "type": "directory_summary", # Collapsed star/blackhole
                            "size": child_size,
                            "category": "#44475a"
                        })
                        node["size"] += child_size
    except PermissionError:
        pass
    except Exception as e:
        print(f"Error scanning {path}: {e}")

    # Sort children by size for better visualization layout (largest first)
    node["children"].sort(key=lambda x: x["size"], reverse=True)
    
    return node
