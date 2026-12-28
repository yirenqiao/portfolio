"""Turn the public list of Have I Been Pwned into the small file that the page reads.

    python scripts/build_data.py                 # download the list
    python scripts/build_data.py breaches.json   # or use a saved copy

Data: Have I Been Pwned, CC BY 4.0, https://haveibeenpwned.com/API/v3
"""
import json
import pathlib
import sys
import urllib.request
from datetime import date

URL = "https://haveibeenpwned.com/api/v3/breaches"
OUT = pathlib.Path(__file__).parent.parent / "src" / "data" / "leaks.json"

# The kinds of data that the page talks about. The order is the order of the bits in the file.
KINDS = ["Passwords", "Names", "Phone numbers", "Physical addresses", "Dates of birth", "IP addresses", "Usernames"]
FLAGS = ("IsSpamList", "IsFabricated", "IsStealerLog", "IsMalware")


def load(argv):
    if len(argv) > 1:
        return json.loads(pathlib.Path(argv[1]).read_text(encoding="utf-8"))
    request = urllib.request.Request(URL, headers={"User-Agent": "leak-story"})
    with urllib.request.urlopen(request, timeout=60) as reply:
        return json.load(reply)


def keep(leak):
    """Checked by the list, tied to one site, and not a collection of other leaks."""
    return bool(leak["Domain"]) and leak["IsVerified"] and not any(leak[f] for f in FLAGS)


def main(argv):
    everything = load(argv)
    kept = sorted((b for b in everything if keep(b)), key=lambda b: (b["BreachDate"], b["Name"]))
    rows = []
    for b in kept:
        bits = sum(1 << i for i, kind in enumerate(KINDS) if kind in b["DataClasses"])
        # Sites that the list marks as sensitive are counted, but not named.
        name = None if b["IsSensitive"] else b["Title"]
        rows.append([name, b["BreachDate"], b["PwnCount"], bits, int(b["AddedDate"][:4])])
    result = {
        "source": URL,
        "taken": max(b["AddedDate"] for b in everything)[:10],
        "listed": len(everything),
        "kinds": KINDS,
        "leaks": rows,
    }
    OUT.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(rows)} of {len(everything)} leaks, {sum(r[2] for r in rows):,} accounts, until {date.fromisoformat(result['taken'])}")


if __name__ == "__main__":
    main(sys.argv)
