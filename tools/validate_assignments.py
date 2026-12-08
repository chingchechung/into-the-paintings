"""Validate explicitly selected public assignment exports using local files only."""

import argparse
import json
from pathlib import Path
import re
import sys


JS_WHITESPACE = "\t\n\v\f\r \u00a0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"
OPTION_TEXT = ("title", "prompt", "explanationText")
CHOICES = ("A", "B", "C", "D")
FORM_PATH = re.compile(r"https://docs\.google\.com/forms/(?:u/[0-9]+/)?d/(?:e/)?([A-Za-z0-9_-]+)/(?:viewform|edit)")
URI_PARAM = re.compile(r"([A-Za-z0-9_.~-]+)=((?:[A-Za-z0-9_.~+/-]|%[0-9A-Fa-f]{2})*)")


class ContractError(ValueError):
    """A document could not be accepted as a public export."""


def _error(path, reason):
    raise ContractError(f"{path}: {reason}")


def _uri_parts(value):
    path_query, hash_mark, fragment = value.partition("#")
    if hash_mark and not re.fullmatch(r"[A-Za-z0-9_=.-]+", fragment):
        return None
    path, query_mark, query = path_query.partition("?")
    pairs = []
    if query_mark:
        for field in query.split("&"):
            pair = URI_PARAM.fullmatch(field)
            if not pair:
                return None
            pairs.append(pair.groups())
    return path, pairs


def _repeated_placeholder(value):
    return value.lower()[0] in "xyz0_-" and len(set(value.lower())) == 1


def _video(value):
    parts = _uri_parts(value)
    if parts is None:
        return False
    path, params = parts
    ids = [item for key, item in params if key == "v"]
    if path.startswith("https://youtu.be/") and not ids:
        video_id = path.removeprefix("https://youtu.be/")
    elif path in ("https://youtube.com/watch", "https://www.youtube.com/watch") and len(ids) == 1:
        video_id = ids[0]
    else:
        return False
    return bool(re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id)) and not _repeated_placeholder(video_id)


def _form(value):
    parts = _uri_parts(value)
    if parts is None:
        return False
    path, _ = parts
    if path.startswith("https://forms.gle/"):
        form_id = path.removeprefix("https://forms.gle/")
    else:
        result = FORM_PATH.fullmatch(path)
        if not result:
            return False
        form_id = result[1]
    return (bool(re.fullmatch(r"[A-Za-z0-9_-]+", form_id)) and not _repeated_placeholder(form_id)
            and form_id.lower() not in ("placeholder", "example") and form_id not in ("YOUR_FORM_ID", "FORM_ID"))


def _fields(item, path, required, optional=()):
    if not isinstance(item, dict):
        _error(path, "Expected a JSON object")
    missing = [key for key in required if key not in item]
    if missing:
        _error(f"{path}.{missing[0]}", "Required field is missing")
    extra = next((key for key in item if key not in required + optional), None)
    if extra is not None:
        _error(f"{path}.{extra}", "Unknown field")


def _text(value, path, blank=False):
    if not isinstance(value, str):
        _error(path, "Expected a text value")
    normalized = value.strip(JS_WHITESPACE)
    if not blank and not normalized:
        _error(path, "Enter a nonblank value")
    return normalized


def _id(unit_id, path):
    if not isinstance(unit_id, str) or not re.fullmatch(r"S(?:0[1-9]|1[0-2])", unit_id):
        _error(path, "Use S01 through S12")


def _url(value, path, predicate, provider):
    effective = _text(value, path)
    if not predicate(effective):
        _error(path, f"Enter a supported HTTPS {provider} URL without a placeholder ID")
    return effective


def _question(raw, position, version):
    path = f"questions[{position - 1}]"
    answer = "correctOption" if version == 1 else "correctOptions"
    _fields(raw, path, ("id", "questionVideoUrl", "explanationVideoUrl", "options", answer), OPTION_TEXT)
    expected = f"Q{position:02}"
    if raw["id"] != expected:
        _error(f"{path}.id", f"Use {expected} in this position")
    items = raw["options"]
    if not isinstance(items, list) or len(items) not in ((4,) if version == 1 else (3, 4)):
        _error(f"{path}.options", "Provide four options for v1 or three or four options for v2")
    result = dict(raw)
    result["options"] = [_text(item, f"{path}.options[{index}]") for index, item in enumerate(items)]
    for key in ("questionVideoUrl", "explanationVideoUrl"):
        result[key] = _url(raw[key], f"{path}.{key}", _video, "YouTube")
    for key in OPTION_TEXT:
        if key in raw:
            result[key] = _text(raw[key], f"{path}.{key}", blank=True)
    if version == 1:
        if raw[answer] not in CHOICES:
            _error(f"{path}.{answer}", "Choose one exact label from A through D")
    else:
        accepted = raw[answer]
        if (not isinstance(accepted, list) or not accepted or any(label not in CHOICES[:len(items)] for label in accepted)
                or len(set(accepted)) != len(accepted)):
            _error(f"{path}.{answer}", "List one or more distinct existing option labels")
        result[answer] = list(accepted)
    return result


def validate_unit(raw, expected_id=None):
    """Read and normalize one parsed v1 or v2 public unit."""
    _fields(raw, "Assignment", ("schemaVersion", "unitId", "title", "googleFormUrl", "questions"))
    version = raw["schemaVersion"]
    if type(version) not in (int, float) or version not in (1, 2):
        _error("schemaVersion", "Use numeric version 1 or 2")
    _id(raw["unitId"], "unitId")
    if expected_id is not None and raw["unitId"] != expected_id:
        _error("unitId", "The unit ID must match its Sxx.json filename")
    questions = raw["questions"]
    if not isinstance(questions, list) or len(questions) not in (4, 5):
        _error("questions", "Provide four or five questions in order")
    return dict(raw, title=_text(raw["title"], "title"), googleFormUrl=_url(raw["googleFormUrl"], "googleFormUrl", _form, "Google Forms"),
                questions=[_question(question, index, version) for index, question in enumerate(questions, 1)])


def validate_manifest(raw):
    """Read and normalize an allowlist without opening its companion files."""
    _fields(raw, "Manifest", ("schemaVersion", "units"))
    version = raw["schemaVersion"]
    if type(version) not in (int, float) or version != 1:
        _error("schemaVersion", "Use numeric version 1")
    if not isinstance(raw["units"], list) or len(raw["units"]) > 12:
        _error("units", "Provide an array of up to 12 entries")
    normalized = []
    ids = set()
    for index, entry in enumerate(raw["units"]):
        path = f"units[{index}]"
        _fields(entry, path, ("unitId", "title", "file"))
        unit_id = entry["unitId"]
        _id(unit_id, f"{path}.unitId")
        if unit_id in ids:
            _error(f"{path}.unitId", "The unit is already listed")
        if entry["file"] != f"{unit_id}.json":
            _error(f"{path}.file", f"Use {unit_id}.json without a directory or URL")
        normalized.append(dict(entry, title=_text(entry["title"], f"{path}.title")))
        ids.add(unit_id)
    return dict(raw, units=normalized)


def _reject_non_json(value):
    raise ValueError(f"Invalid JSON constant {value}")


def _read(path):
    if not path.is_file():
        _error(path, "Expected a regular local JSON file")
    try:
        return json.loads(path.read_text(encoding="utf-8"), parse_constant=_reject_non_json)
    except (OSError, ValueError) as error:
        raise ContractError(f"{path}: Cannot read UTF-8 JSON ({error})") from error


def _validate_file(path):
    if path.name != "manifest.json":
        if not re.fullmatch(r"S(?:0[1-9]|1[0-2])\.json", path.name):
            _error(path, "Use the exact Sxx.json filename or manifest.json")
        validate_unit(_read(path), path.stem)
        return
    for entry in validate_manifest(_read(path))["units"]:
        unit_path = path.parent / entry["file"]
        if unit_path.is_symlink():
            _error(unit_path, "The listed unit must not be a symlink")
        try:
            unit = validate_unit(_read(unit_path), entry["unitId"])
            if unit["title"] != entry["title"]:
                _error("title", "The unit title differs from the manifest entry")
        except ContractError as error:
            raise ContractError(f"{unit_path}: {error}") from error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+", type=Path, help="Exact Sxx.json or manifest.json paths")
    failed = False
    for path in parser.parse_args().files:
        try:
            _validate_file(path)
        except ContractError as error:
            failed = True
            print(f"INVALID {path}: {error}", file=sys.stderr)
        else:
            print(f"VALID {path}")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
