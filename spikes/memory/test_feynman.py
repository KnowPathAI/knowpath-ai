import json
import unittest

from run_feynman import JsonObject, evaluate, validate, verify_report


class FeynmanValidationTest(unittest.TestCase):
    def setUp(self) -> None:
        self.assignment: JsonObject = {
            "criteria": [{"id": "c1", "citation_id": "p1"}],
            "passages": [{"id": "p1", "text": "Tệp có thể ở chế độ chỉ đọc."}],
            "learner_answer": "Tệp có tên.",
        }
        self.item: JsonObject = {
            "criterion_id": "c1",
            "label": "missing",
            "learner_quote": None,
            "citation_id": "p1",
            "feedback": "Bổ sung chế độ chỉ đọc.",
        }

    def test_missing_uses_wiki_citation_without_learner_quote(self) -> None:
        result = {"items": [self.item]}
        self.assertEqual(validate(json.dumps(result), self.assignment), result)

    def test_wiki_text_cannot_be_used_as_a_learner_quote(self) -> None:
        item = dict(self.item, label="correct", learner_quote=self.assignment["passages"][0]["text"])
        with self.assertRaisesRegex(ValueError, "Invalid learner quote"):
            validate(json.dumps({"items": [item]}), self.assignment)

    def test_rejects_citation_outside_the_supplied_passages(self) -> None:
        item = dict(self.item, citation_id="p2")
        with self.assertRaisesRegex(ValueError, "Wrong citation"):
            validate(json.dumps({"items": [item]}), self.assignment)

    def test_insufficient_evidence_can_use_null_citation_and_quote(self) -> None:
        assignment = dict(self.assignment, passages=[])
        item = dict(self.item, label="unverifiable", citation_id=None)
        result = {"items": [item]}
        self.assertEqual(validate(json.dumps(result), assignment), result)

    def test_offline_verification_rejects_modified_summary(self) -> None:
        case = {"id": "sample", "explanation": self.assignment["learner_answer"], "expected": ["missing"]}
        fixture = dict(self.assignment, topic="Tệp", cases=[case])
        row = evaluate(case, json.dumps({"items": [self.item]}), self.assignment)
        row["actual"] = ["correct"]
        with self.assertRaisesRegex(ValueError, "failed offline verification"):
            verify_report({"cases": [row]}, fixture, {})


if __name__ == "__main__":
    unittest.main()
