#!/usr/bin/env python3
"""LeanRun AI full-stack app server.

No third-party dependencies are required. It serves the static frontend, persists
app data in data/app_state.json, and stores uploaded images under data/uploads.
"""
from __future__ import annotations

import copy
import json
import mimetypes
import os
import random
import re
import shutil
import sys
import time
import uuid
import hashlib
from datetime import datetime
from http import HTTPStatus
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
UPLOAD_DIR = DATA_DIR / "uploads"
STATE_FILE = DATA_DIR / "app_state.json"
MAX_UPLOAD_BYTES = 8 * 1024 * 1024
DEMO_USERS: dict[str, str] = {
    "test": hashlib.sha256("test123".encode("utf-8")).hexdigest(),
}

MEAL_PRESETS: dict[str, dict[str, Any]] = {
    "breakfast": {"name": "早餐", "icon": "☕", "foods": "鸡蛋 / 全麦面包 / 拿铁", "kcal": 430, "tags": ["高蛋白", "碳水适中", "已估算"]},
    "lunch": {"name": "午餐", "icon": "◒", "foods": "鸡胸肉沙拉 / 米饭半份 / 汤", "kcal": 610, "tags": ["外食", "蛋白充足", "少油"]},
    "dinner": {"name": "晚餐", "icon": "◐", "foods": "三文鱼 / 蔬菜 / 红薯", "kcal": 480, "tags": ["清淡", "低脂", "建议餐"]},
    "snack": {"name": "加餐", "icon": "✦", "foods": "希腊酸奶 / 蓝莓", "kcal": 160, "tags": ["可选", "低热量"]},
}

DEFAULT_STATE: dict[str, Any] = {
    "profile": {
        "gender": "男性",
        "currentWeightJin": 160,
        "targetWeightJin": 140,
        "days": 60,
        "dailyBudget": 1650,
        "weeklyRunGoal": 20,
        "todayWeightJin": 160,
        "planAdvice": "请先登录并上传饮食、跑步数据，AI 会根据你的记录生成动态建议。",
    },
    "account": {
        "loggedIn": False,
        "provider": None,
        "username": "",
        "displayName": "未登录用户",
        "avatarText": "未",
        "lastLoginAt": "",
    },
    "meals": {
        "breakfast": {"name": "早餐", "icon": "☕", "foods": "等待上传早餐图片", "kcal": 0, "tags": ["待上传"], "uploaded": False, "preview": None},
        "lunch": {"name": "午餐", "icon": "◒", "foods": "等待上传午餐图片", "kcal": 0, "tags": ["待上传"], "uploaded": False, "preview": None},
        "dinner": {"name": "晚餐", "icon": "◐", "foods": "等待上传晚餐图片", "kcal": 0, "tags": ["待上传"], "uploaded": False, "preview": None},
        "snack": {"name": "加餐", "icon": "✦", "foods": "可选加餐，上传后估算", "kcal": 0, "tags": ["可选"], "uploaded": False, "preview": None},
    },
    "run": {
        "uploaded": False,
        "preview": None,
        "distance": 0,
        "duration": "--",
        "calories": 0,
        "pace": "--",
        "heartRate": "--",
        "steps": 0,
        "pressure": 0,
        "weeklyDistance": 0,
    },
    "foodLogs": [],
    "runLogs": [],
    "trends": {"calories": [], "runs": []},
}


def ensure_data() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    UPLOAD_DIR.mkdir(exist_ok=True)
    if not STATE_FILE.exists():
        save_state(copy.deepcopy(DEFAULT_STATE))


def load_state() -> dict[str, Any]:
    ensure_data()
    try:
        with STATE_FILE.open("r", encoding="utf-8") as f:
            state = json.load(f)
    except (json.JSONDecodeError, OSError):
        state = copy.deepcopy(DEFAULT_STATE)
    return merge_defaults(state, DEFAULT_STATE)


def merge_defaults(state: Any, default: Any) -> Any:
    if isinstance(default, dict):
        if not isinstance(state, dict):
            state = {}
        merged = copy.deepcopy(default)
        for key, value in state.items():
            merged[key] = merge_defaults(value, default[key]) if key in default else value
        return merged
    return state


def save_state(state: dict[str, Any]) -> None:
    DATA_DIR.mkdir(exist_ok=True)
    temp = STATE_FILE.with_suffix(".tmp")
    with temp.open("w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
    temp.replace(STATE_FILE)


def json_response(handler: SimpleHTTPRequestHandler, payload: Any, status: int = 200) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


def error_response(handler: SimpleHTTPRequestHandler, message: str, status: int = 400) -> None:
    json_response(handler, {"ok": False, "error": message}, status)


def read_json(handler: SimpleHTTPRequestHandler) -> dict[str, Any]:
    length = int(handler.headers.get("Content-Length") or 0)
    if length > 1024 * 1024:
        raise ValueError("请求体过大")
    raw = handler.rfile.read(length) if length else b"{}"
    return json.loads(raw.decode("utf-8") or "{}")


def clamp(value: float, low: float, high: float) -> float:
    return min(high, max(low, value))


def estimate_plan(profile: dict[str, Any]) -> dict[str, Any]:
    current_kg = float(profile.get("currentWeightJin") or 0) / 2
    target_kg = float(profile.get("targetWeightJin") or 0) / 2
    days = max(14, int(float(profile.get("days") or 60)))
    lose_kg = max(0, current_kg - target_kg)
    required_gap = round((lose_kg * 7700) / days) if days else 0
    estimated_maintain = round(22 * current_kg * 1.42)
    safe_food_gap = clamp(round(required_gap * 0.58), 350, 760)
    daily_budget = int(clamp(round((estimated_maintain - safe_food_gap) / 10) * 10, 1400, 2200))
    weekly_run_goal = int(clamp(round((required_gap * 7 * 0.24) / 65), 12, 35))
    intensity = "偏高" if required_gap > 1000 else "中高" if required_gap > 650 else "稳健"
    advice = f"AI 建议每日 {daily_budget} kcal，周跑量 {weekly_run_goal} km。目标强度{intensity}，饮食缺口和跑步消耗分摊执行；若连续 7 天体重下降超过 2 斤，建议上调 100 kcal。"
    return {"dailyBudget": daily_budget, "weeklyRunGoal": weekly_run_goal, "requiredDailyGap": required_gap, "intensity": intensity, "advice": advice}


def sync_plan_to_logs(state: dict[str, Any]) -> None:
    budget = state["profile"]["dailyBudget"]
    for log in state.get("foodLogs", []):
        net = log.get("net") or log.get("total") or 0
        log["budget"] = budget
        log["status"] = "达标" if net <= budget else "超额"


def date_parts() -> dict[str, str]:
    now = datetime.now()
    return {"month": now.strftime("%Y-%m"), "monthLabel": f"{now.year}年{now.month}月", "date": now.strftime("%m月%d日")}


def save_upload(raw: bytes, filename: str, prefix: str) -> str:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(filename or "upload.jpg").suffix.lower()
    if suffix not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
        suffix = ".jpg"
    name = f"{prefix}-{int(time.time())}-{uuid.uuid4().hex[:8]}{suffix}"
    path = UPLOAD_DIR / name
    with path.open("wb") as f:
        f.write(raw)
    return f"/uploads/{name}"


def parse_multipart(handler: SimpleHTTPRequestHandler) -> tuple[dict[str, str], bytes, str]:
    content_type = handler.headers.get("Content-Type", "")
    match = re.search(r"boundary=(.+)", content_type)
    if not match:
        raise ValueError("缺少 multipart boundary")
    boundary = match.group(1).strip().strip('"').encode()
    length = int(handler.headers.get("Content-Length") or 0)
    if length <= 0 or length > MAX_UPLOAD_BYTES:
        raise ValueError("上传文件过大，最大 8MB")
    body = handler.rfile.read(length)
    fields: dict[str, str] = {}
    file_bytes = b""
    filename = "upload.jpg"
    for part in body.split(b"--" + boundary):
        if b"\r\n\r\n" not in part:
            continue
        headers_raw, data = part.split(b"\r\n\r\n", 1)
        data = data.rstrip(b"\r\n-")
        headers_text = headers_raw.decode("utf-8", "ignore")
        name_match = re.search(r'name="([^"]+)"', headers_text)
        if not name_match:
            continue
        name = name_match.group(1)
        filename_match = re.search(r'filename="([^"]*)"', headers_text)
        if filename_match:
            filename = Path(filename_match.group(1)).name or filename
            file_bytes = data
        else:
            fields[name] = data.decode("utf-8", "ignore")
    if not file_bytes:
        raise ValueError("没有找到上传文件")
    return fields, file_bytes, filename


def analyze_meal(meal_key: str, image_url: str) -> dict[str, Any]:
    preset = MEAL_PRESETS.get(meal_key, MEAL_PRESETS["snack"])
    variance = random.randint(-30, 90)
    return {**preset, "preview": image_url, "uploaded": True, "kcal": max(120, int(preset["kcal"]) + variance), "tags": ["AI识别", *preset["tags"][:2]]}


def analyze_run(image_url: str) -> dict[str, Any]:
    return {
        "uploaded": True,
        "preview": image_url,
        "distance": 5,
        "duration": "00:33:36",
        "calories": 293,
        "pace": "6'43\"/km",
        "heartRate": 149,
        "steps": 5932,
        "pressure": 2.7,
        "weeklyDistance": 12.4,
    }


def update_today_food_log(state: dict[str, Any]) -> None:
    parts = date_parts()
    meals = state["meals"]
    total = sum(int(meal.get("kcal") or 0) for meal in meals.values())
    net = max(0, total - int(state["run"].get("calories") or 0))
    budget = int(state["profile"]["dailyBudget"])
    summary = " / ".join(f"{meal['name']} {meal.get('kcal') or '待上传'}" for meal in [meals["breakfast"], meals["lunch"], meals["dinner"]])
    log = {**parts, "weekday": "今天", "total": total, "budget": budget, "net": net, "status": "达标" if net <= budget else "超额", "meals": summary, "advice": "已根据今日上传图片刷新热量估算"}
    state["foodLogs"] = [log, *[item for item in state.get("foodLogs", []) if item.get("date") != parts["date"]]]


def update_today_run_log(state: dict[str, Any]) -> None:
    parts = date_parts()
    run = state["run"]
    log = {**parts, "title": "今日跑步", "distance": run["distance"], "duration": run["duration"], "calories": run["calories"], "pace": run["pace"], "heartRate": run["heartRate"], "status": "达标"}
    state["runLogs"] = [log, *[item for item in state.get("runLogs", []) if item.get("date") != parts["date"]]]


def now_label() -> str:
    return datetime.now().strftime("%Y/%m/%d %H:%M:%S")


def login_account(state: dict[str, Any], username: str = "", password: str = "") -> dict[str, Any]:
    username = (username or "").strip()
    password = password or ""
    if not username or not password:
        raise ValueError("请输入账号和密码")
    password_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    if DEMO_USERS.get(username) != password_hash:
        raise ValueError("账号或密码不正确")
    account = {
        "loggedIn": True,
        "provider": "password",
        "username": username,
        "displayName": f"用户 {username}",
        "avatarText": username[:2].upper(),
        "lastLoginAt": now_label(),
    }
    state["account"] = account
    return account


class LeanRunHandler(SimpleHTTPRequestHandler):
    server_version = "LeanRunAI/1.0"

    def translate_path(self, path: str) -> str:
        parsed = urlparse(path)
        route = parsed.path
        if route.startswith("/uploads/"):
            rel = route.removeprefix("/uploads/")
            return str((UPLOAD_DIR / rel).resolve())
        if route == "/":
            return str(ROOT / "index.html")
        return str((ROOT / route.lstrip("/")).resolve())

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            json_response(self, {"ok": True, "service": "LeanRun AI"})
            return
        if parsed.path == "/api/state":
            json_response(self, {"ok": True, "state": load_state()})
            return
        if parsed.path == "/api/reset":
            state = copy.deepcopy(DEFAULT_STATE)
            save_state(state)
            json_response(self, {"ok": True, "state": state})
            return
        return super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        try:
            if parsed.path == "/api/state":
                payload = read_json(self)
                state = merge_defaults(payload.get("state", {}), DEFAULT_STATE)
                save_state(state)
                json_response(self, {"ok": True, "state": state})
                return
            if parsed.path == "/api/plan":
                state = load_state()
                payload = read_json(self)
                draft = {**state["profile"], **payload}
                estimate = estimate_plan(draft)
                state["profile"].update({
                    "currentWeightJin": float(draft.get("currentWeightJin", state["profile"]["currentWeightJin"])),
                    "targetWeightJin": float(draft.get("targetWeightJin", state["profile"]["targetWeightJin"])),
                    "days": int(float(draft.get("days", state["profile"]["days"]))),
                    "todayWeightJin": float(draft.get("todayWeightJin", state["profile"]["todayWeightJin"])),
                    "dailyBudget": estimate["dailyBudget"],
                    "weeklyRunGoal": estimate["weeklyRunGoal"],
                    "planAdvice": estimate["advice"],
                })
                sync_plan_to_logs(state)
                save_state(state)
                json_response(self, {"ok": True, "state": state, "estimate": estimate})
                return
            if parsed.path == "/api/login":
                state = load_state()
                payload = read_json(self)
                account = login_account(state, str(payload.get("username") or ""), str(payload.get("password") or ""))
                save_state(state)
                json_response(self, {"ok": True, "state": state, "account": account})
                return
            if parsed.path == "/api/logout":
                state = load_state()
                state["account"] = copy.deepcopy(DEFAULT_STATE["account"])
                save_state(state)
                json_response(self, {"ok": True, "state": state})
                return
            if parsed.path == "/api/upload/meal":
                fields, raw, filename = parse_multipart(self)
                meal_key = fields.get("meal", "snack")
                image_url = save_upload(raw, filename, f"meal-{meal_key}")
                state = load_state()
                state["meals"][meal_key] = analyze_meal(meal_key, image_url)
                update_today_food_log(state)
                save_state(state)
                json_response(self, {"ok": True, "state": state, "meal": state["meals"][meal_key]})
                return
            if parsed.path == "/api/upload/run":
                _fields, raw, filename = parse_multipart(self)
                image_url = save_upload(raw, filename, "run")
                state = load_state()
                analyzed = analyze_run(image_url)
                state["run"].update(analyzed)
                update_today_run_log(state)
                save_state(state)
                json_response(self, {"ok": True, "state": state, "run": state["run"]})
                return
        except json.JSONDecodeError:
            error_response(self, "JSON 格式不正确", HTTPStatus.BAD_REQUEST)
            return
        except ValueError as exc:
            error_response(self, str(exc), HTTPStatus.BAD_REQUEST)
            return
        except Exception as exc:  # pragma: no cover - defensive server guard
            error_response(self, f"服务端错误：{exc}", HTTPStatus.INTERNAL_SERVER_ERROR)
            return
        error_response(self, "未知 API", HTTPStatus.NOT_FOUND)

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write("[%s] %s\n" % (self.log_date_time_string(), fmt % args))


def main() -> None:
    ensure_data()
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    mimetypes.add_type("application/javascript", ".js")
    server = ThreadingHTTPServer((host, port), LeanRunHandler)
    print(f"LeanRun AI app running at http://{host}:{port}")
    print(f"Data file: {STATE_FILE}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
