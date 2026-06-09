from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from server import LeanRunHandler  # noqa: E402


class handler(LeanRunHandler):
    pass
