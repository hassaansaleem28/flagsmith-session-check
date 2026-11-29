"""Relay one operator action to this session's localhost-only lab."""
import os
import sys
import time
import uuid
from pathlib import Path

root = Path(__file__).parent
actions = {"screen", "console", "sync", "reload", "evaluate"}
if len(sys.argv) != 2 or sys.argv[1] not in actions:
    sys.exit("Choose one of: " + ", ".join(sorted(actions)))
key = uuid.uuid4().hex
tmp = root / (key + ".tmp")
tmp.write_text(sys.argv[1])
os.replace(tmp, root / (key + ".request"))
reply = root / (key + ".reply")
for _ in range(300):
    if reply.exists():
        print(reply.read_text())
        break
    time.sleep(0.1)
else:
    sys.exit("Lab response timed out")
