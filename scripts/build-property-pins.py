"""Build the offline PIN directory from the India Post OGD CSV (plain or gzip)."""

import csv
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

source = Path(sys.argv[1])
destination = Path(__file__).resolve().parents[1] / "public" / "property-pins"
open_csv = gzip.open if source.suffix == ".gz" else open
offices = defaultdict(set)

with open_csv(source, "rt", encoding="utf-8-sig", newline="") as input_file:
    for row in csv.DictReader(input_file):
        pin = row["pincode"].strip()
        if not re.fullmatch(r"[1-9][0-9]{5}", pin):
            continue
        name = re.sub(r"\s+(?:[BSH]\.O\.?|[BSH]O)$", "", row["officename"].strip(), flags=re.I)
        district, state = (row[key].strip() for key in ("district", "statename"))
        offices[pin].add((name, district.title(), state.title()))

if len(offices) < 19000:
    raise ValueError("Expected the nationwide India Post directory")

destination.mkdir(parents=True, exist_ok=True)
for prefix in "123456789":
    records = {pin: sorted(offices[pin]) for pin in sorted(offices) if pin.startswith(prefix)}
    (destination / f"{prefix}.json").write_text(
        "{\n" + ",\n".join(f'"{pin}":{json.dumps(rows, ensure_ascii=False, separators=(",", ":"))}'
                          for pin, rows in records.items()) + "\n}\n",
        encoding="utf-8",
    )

print(f"{len(offices):,} PIN codes")
