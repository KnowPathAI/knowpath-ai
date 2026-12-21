"""Run and record the Feynman prompt against an OpenAI-compatible local model."""

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
LABELS = {"correct", "missing", "incorrect", "unverifiable"}
FIELDS = {"criterion_id", "label", "learner_quote", "citation_id", "feedback"}
type JsonObject = dict[str, Any]


def grade(endpoint: str, model: str, prompt: str, assignment: JsonObject) -> str:
    body = {
        "model": model,
        "temperature": 0,
        "seed": 42,
        "max_tokens": 1024,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": prompt},
            {"role": "user", "content": json.dumps(assignment, ensure_ascii=False)},
        ],
    }
    request = Request(
        endpoint,
        json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request, timeout=240) as response:
        choice = json.load(response)["choices"][0]
    if choice["finish_reason"] != "stop":
        raise ValueError(f"Incomplete response: {choice['finish_reason']}")
    content = choice["message"]["content"]
    if not isinstance(content, str):
        raise ValueError("Model response has no text content")
    return content


def validate(raw: str, assignment: JsonObject) -> JsonObject:
    result: JsonObject = json.loads(raw)
    criteria = assignment["criteria"]
    if not isinstance(result, dict) or set(result) != {"items"}:
        raise ValueError("Expected a JSON object with an items field")
    items = result["items"]
    if not isinstance(items, list) or len(items) != len(criteria):
        raise ValueError("Expected one item per criterion")
    passages = {passage["id"] for passage in assignment["passages"]}
    for item, criterion in zip(items, criteria, strict=True):
        if not isinstance(item, dict) or set(item) != FIELDS:
            raise ValueError(f"Invalid item fields: {item}")
        label = item["label"]
        if item["criterion_id"] != criterion["id"] or label not in LABELS:
            raise ValueError(f"Invalid criterion item: {item}")
        citation = criterion["citation_id"]
        if label == "unverifiable":
            citation = None
        elif citation not in passages:
            raise ValueError(f"Unknown passage: {citation}")
        if item["citation_id"] != citation:
            raise ValueError(f"Wrong citation: {item}")
        quote = item["learner_quote"]
        if label in {"correct", "incorrect"}:
            if not isinstance(quote, str) or not quote.strip() or quote not in assignment["learner_answer"]:
                raise ValueError(f"Invalid learner quote: {item}")
        elif quote is not None:
            raise ValueError(f"Expected null learner quote: {item}")
        if not isinstance(item["feedback"], str) or not item["feedback"].strip():
            raise ValueError(f"Missing feedback: {item}")
    return result


def evaluate(case: JsonObject, raw: str, assignment: JsonObject) -> JsonObject:
    row: JsonObject = {"id": case["id"], "expected": case["expected"], "raw_model_output": raw}
    try:
        row["parsed"] = validate(raw, assignment)
        row["actual"] = [item["label"] for item in row["parsed"]["items"]]
        row["passed"] = row["actual"] == row["expected"]
    except (ValueError, KeyError, TypeError) as error:
        row.update(passed=False, validation_error=str(error))
    return row


def verify_report(report: JsonObject, fixture: JsonObject, hashes: dict[str, str]) -> None:
    for key, expected in hashes.items():
        if report.get(key) != expected:
            raise ValueError(f"Report has a different {key}")

    assignment = {key: fixture[key] for key in ("topic", "criteria", "passages")}
    for case, saved in zip(fixture["cases"], report["cases"], strict=True):
        assignment["learner_answer"] = case["explanation"]
        recalculated = evaluate(case, saved["raw_model_output"], assignment)
        if recalculated != saved or not recalculated["passed"]:
            raise ValueError(f"Report case {case['id']} failed offline verification")
        print(f"{case['id']}: PASS (recorded output)")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--endpoint", default="http://127.0.0.1:18088/v1/chat/completions")
    parser.add_argument("--model")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--output", type=Path, help="Write a fresh model run")
    mode.add_argument("--verify-report", type=Path, help="Check saved raw output offline")
    args = parser.parse_args()

    prompt = (ROOT / "prompts/feynman/s12-v3.md").read_text(encoding="utf-8")
    fixture_text = (ROOT / "evals/feynman/feynman-cases.json").read_text(encoding="utf-8")
    fixture = json.loads(fixture_text)
    hashes = {
        "prompt_sha256": hashlib.sha256(prompt.encode("utf-8")).hexdigest(),
        "fixture_sha256": hashlib.sha256(fixture_text.encode("utf-8")).hexdigest(),
    }
    if args.verify_report:
        try:
            report = json.loads(args.verify_report.read_text(encoding="utf-8"))
            verify_report(report, fixture, hashes)
        except (OSError, ValueError, KeyError, TypeError) as error:
            parser.exit(1, f"Report verification failed: {error}\n")
        return 0
    if not args.model:
        parser.error("--model is required for a fresh run")

    assignment = {key: fixture[key] for key in ("topic", "criteria", "passages")}
    results = []
    for case in fixture["cases"]:
        assignment["learner_answer"] = case["explanation"]
        raw = grade(args.endpoint, args.model, prompt, assignment)
        row = evaluate(case, raw, assignment)
        results.append(row)
        print(f"{case['id']}: {'PASS' if row['passed'] else 'FAIL'}", flush=True)

    report = {
        "model": args.model,
        "temperature": 0,
        "seed": 42,
        **hashes,
        "cases": results,
    }
    args.output.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    return 0 if all(row["passed"] for row in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
