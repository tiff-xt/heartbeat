"""Rebuild public/exercises.json from free-exercise-db (public domain, Unlicense).

Usage:
    curl -sSL -o /tmp/exercises.json \
      https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json
    python3 scripts/build-exercise-library.py /tmp/exercises.json
"""

import json
import sys
from pathlib import Path

src = json.loads(Path(sys.argv[1]).read_text())
out = [
    {
        "id": x["id"],
        "name": x["name"],
        "steps": [s.strip() for s in x.get("instructions", []) if s.strip()],
        "muscles": x.get("primaryMuscles", []),
        "equipment": x.get("equipment") or "",
        "level": x.get("level") or "",
        "images": len(x.get("images", [])),
    }
    for x in src
]
dest = Path(__file__).resolve().parent.parent / "public" / "exercises.json"
dest.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print(f"wrote {len(out)} exercises to {dest} ({dest.stat().st_size // 1024} KB)")
