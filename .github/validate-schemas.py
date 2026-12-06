"""Validate repository JSON contracts without installing anything into a skill."""
import json
from pathlib import Path

from jsonschema import Draft202012Validator
from jsonschema.exceptions import best_match

ROOT = Path(__file__).resolve().parent.parent
PAIRS = (
    ("evals/schema/cases.schema.json", "evals/cases.json"),
    ("evals/schema/results.schema.json", None),
    ("backend-engineering-knowledge-base/rules/critical-rules.schema.json",
     "backend-engineering-knowledge-base/rules/critical-rules.json"),
    ("backend-engineering-knowledge-base/rules/exceptions.schema.json",
     "backend-engineering-knowledge-base/rules/exceptions.json"),
    ("skills/context-doctor/assets/assessment-schema.json", None),
)


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


for schema_path, data_path in PAIRS:
    schema = read(schema_path)
    Draft202012Validator.check_schema(schema)
    if data_path:
        error = best_match(Draft202012Validator(
            schema, format_checker=Draft202012Validator.FORMAT_CHECKER
        ).iter_errors(read(data_path)))
        if error:
            raise SystemExit(f"{data_path}:{error.json_path}: {error.message}")
    print(f"Validated {schema_path}" + (f" and {data_path}" if data_path else ""))
