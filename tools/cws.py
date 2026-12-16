"""Chrome Web Store release tool (API v2, standard library only).

Usage:
  python tools/cws.py pack                 build dist/chatgpt-editor-expander-<version>.zip
  python tools/cws.py status               show review / publish state
  python tools/cws.py upload               pack and upload the current version
  python tools/cws.py publish              submit the uploaded version for review
  python tools/cws.py release              pack + upload + publish
  python tools/cws.py bump [major|minor|patch]   raise manifest version (default: patch)

Credentials come from environment variables or a git-ignored .cws.env file in the repo root:
  CWS_CLIENT_ID, CWS_CLIENT_SECRET, CWS_REFRESH_TOKEN, CWS_PUBLISHER_ID
  CWS_ITEM_ID (optional, defaults to this extension's id)
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACKAGE_FILES = ["manifest.json", "_locales", "icons", "content", "popup"]
DEFAULT_ITEM_ID = "nabnpijabhbfhhjlfifakpoeknphmnlp"
API = "https://chromewebstore.googleapis.com"


class Extension:
    """The local extension source: version handling and packaging."""

    def __init__(self, root=ROOT):
        self.root = root
        self.manifest_path = root / "manifest.json"

    @property
    def manifest(self):
        return json.loads(self.manifest_path.read_text(encoding="utf-8"))

    @property
    def version(self):
        return self.manifest["version"]

    def bump(self, part="patch"):
        nums = [int(n) for n in self.version.split(".")] + [0, 0]
        major, minor, patch = nums[:3]
        major, minor, patch = {
            "major": (major + 1, 0, 0),
            "minor": (major, minor + 1, 0),
            "patch": (major, minor, patch + 1),
        }[part]
        text = self.manifest_path.read_text(encoding="utf-8")
        new = f"{major}.{minor}.{patch}"
        self.manifest_path.write_text(text.replace(f'"version": "{self.version}"', f'"version": "{new}"', 1), encoding="utf-8")
        return new

    def pack(self):
        out = self.root / "dist" / f"chatgpt-editor-expander-{self.version}.zip"
        out.parent.mkdir(exist_ok=True)
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            for name in PACKAGE_FILES:
                path = self.root / name
                for f in [path] if path.is_file() else sorted(p for p in path.rglob("*") if p.is_file()):
                    z.write(f, f.relative_to(self.root).as_posix())
        return out


class WebStoreClient:
    """Minimal Chrome Web Store API v2 client using an OAuth refresh token."""

    def __init__(self, client_id, client_secret, refresh_token, publisher_id, item_id):
        self.creds = dict(client_id=client_id, client_secret=client_secret, refresh_token=refresh_token)
        self.item = f"publishers/{publisher_id}/items/{item_id}"
        self._token = None

    @classmethod
    def from_env(cls):
        env_file = ROOT / ".cws.env"
        if env_file.exists():
            for line in env_file.read_text(encoding="utf-8").splitlines():
                key, sep, value = line.partition("=")
                if sep and not line.lstrip().startswith("#"):
                    os.environ.setdefault(key.strip(), value.strip().strip('"'))
        names = ["CWS_CLIENT_ID", "CWS_CLIENT_SECRET", "CWS_REFRESH_TOKEN", "CWS_PUBLISHER_ID"]
        missing = [n for n in names if not os.environ.get(n)]
        if missing:
            sys.exit(f"Missing credentials: {', '.join(missing)} (set them in .cws.env or the environment)")
        return cls(*(os.environ[n] for n in names), os.environ.get("CWS_ITEM_ID", DEFAULT_ITEM_ID))

    def token(self):
        if not self._token:
            body = urllib.parse.urlencode({**self.creds, "grant_type": "refresh_token"}).encode()
            self._token = self._send("https://oauth2.googleapis.com/token", body, auth=False)["access_token"]
        return self._token

    def _send(self, url, data=None, method="POST", auth=True, content_type=None):
        req = urllib.request.Request(url, data=data, method=method)
        if auth:
            req.add_header("Authorization", f"Bearer {self.token()}")
        if content_type:
            req.add_header("Content-Type", content_type)
        try:
            with urllib.request.urlopen(req, timeout=120) as res:
                return json.loads(res.read() or b"{}")
        except urllib.error.HTTPError as e:
            sys.exit(f"HTTP {e.code} for {url.split('?')[0]}:\n{e.read().decode(errors='replace')}")

    def status(self):
        return self._send(f"{API}/v2/{self.item}:fetchStatus", method="GET")

    def upload(self, zip_path):
        res = self._send(f"{API}/upload/v2/{self.item}:upload", zip_path.read_bytes(), content_type="application/zip")
        state = res.get("uploadState")
        while state in ("IN_PROGRESS", "UPLOAD_IN_PROGRESS"):
            time.sleep(5)
            state = self.status().get("lastAsyncUploadState")
        if state != "SUCCEEDED":
            sys.exit(f"Upload failed ({state}): {json.dumps(res, indent=2)}")
        return {**res, "uploadState": state}

    def publish(self):
        return self._send(f"{API}/v2/{self.item}:publish", json.dumps({"publishType": "DEFAULT_PUBLISH"}).encode(),
                          content_type="application/json")


class ReleaseCli:
    def __init__(self):
        self.ext = Extension()

    def run(self, argv):
        cmd = argv[0] if argv else "help"
        action = getattr(self, f"cmd_{cmd}", None)
        if not action:
            sys.exit(__doc__)
        action(*argv[1:])

    def cmd_pack(self):
        print(self.ext.pack())

    def cmd_bump(self, part="patch"):
        print(f"version -> {self.ext.bump(part)}")

    def cmd_status(self):
        print(json.dumps(WebStoreClient.from_env().status(), indent=2))

    def cmd_upload(self, client=None):
        client = client or WebStoreClient.from_env()
        zip_path = self.ext.pack()
        print(f"Uploading {zip_path.name} ...")
        print(json.dumps(client.upload(zip_path), indent=2))
        return client

    def cmd_publish(self, client=None):
        res = (client or WebStoreClient.from_env()).publish()
        print(json.dumps(res, indent=2))

    def cmd_release(self):
        self.cmd_publish(self.cmd_upload())


if __name__ == "__main__":
    ReleaseCli().run(sys.argv[1:])
