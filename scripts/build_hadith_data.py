#!/usr/bin/env python3
"""Build NABTA's compact, lossless display dataset from the pinned Open Hadith Data release."""
import gzip
import json
from pathlib import Path

ROOT = Path("hadith-data")
OUTPUT = Path("src/data/hadith-records.json")
EXPECTED = {"bukhari": 7481, "muslim": 7733}
records = []
seen = set()

for collection in ("bukhari", "muslim"):
    path = ROOT / f"{collection}.jsonl.gz"
    count = 0
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line_number, line in enumerate(stream, 1):
            row = json.loads(line)
            if not isinstance(row, dict) or not isinstance(row.get("id"), str):
                raise SystemExit(f"Invalid record identity: {collection}:{line_number}")
            if row["id"] in seen:
                raise SystemExit(f"Duplicate record id: {row['id']}")
            seen.add(row["id"])
            text = row.get("text")
            if not isinstance(text, str) or not text.strip():
                raise SystemExit(f"Missing original full text: {row['id']}")
            kitab = row.get("kitab") or {}
            bab = row.get("bab") or {}
            records.append({
                "id": row["id"],
                "collection": collection,
                "number": row.get("number"),
                "numbers": row.get("numbers") or {},
                "kitab": kitab.get("title") if isinstance(kitab, dict) else None,
                "bab": bab.get("title") if isinstance(bab, dict) else None,
                "edition": (row.get("edition") or {}).get("name"),
                "text": text,
            })
            count += 1
    if count != EXPECTED[collection]:
        raise SystemExit(f"Unexpected {collection} record count: {count} (expected {EXPECTED[collection]})")
    print(f"{collection}: {count} records; all original text fields present")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open("w", encoding="utf-8") as stream:
    json.dump(records, stream, ensure_ascii=False, separators=(",", ":"))
print(f"Wrote {len(records)} source records to {OUTPUT} ({OUTPUT.stat().st_size} bytes)")
