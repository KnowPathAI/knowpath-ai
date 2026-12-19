import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from consolidate import LearningEvent, consolidate, read_events


class ConsolidationTest(unittest.TestCase):
    def setUp(self) -> None:
        self.events = read_events(Path(__file__).with_name("events.jsonl"))

    def test_evidence_links_and_scope(self) -> None:
        results = consolidate(self.events)
        self.assertEqual(len(results), 2)
        events = {event["event_id"]: event for event in self.events}
        for fact in results:
            self.assertTrue(fact["evidence_event_ids"])
            for event_id in fact["evidence_event_ids"] + fact["resolution_event_ids"]:
                event = events[event_id]
                self.assertEqual(fact["workspace_id"], event["workspace_id"])
                self.assertEqual(fact["learner_id"], event["learner_id"])
                self.assertEqual(fact["concept_id"], event["concept_id"])

        by_criterion = {fact["criterion_id"]: fact for fact in results}
        self.assertEqual(by_criterion["choose_half"]["evidence_event_ids"], ["E01", "E08"])
        self.assertEqual(by_criterion["choose_half"]["status"], "active")
        self.assertEqual(by_criterion["compare_middle"]["status"], "resolved")
        self.assertEqual(by_criterion["compare_middle"]["resolution_event_ids"], ["E04", "E05"])

    def test_replay_is_order_independent(self) -> None:
        self.assertEqual(len(self.events), 9)
        self.assertEqual(consolidate(self.events), consolidate(reversed(self.events)))

    def test_regrading_does_not_count_as_second_activity(self) -> None:
        repeated_attempt = [event for event in self.events if event["event_id"] in {"E02", "E08"}]
        self.assertEqual(consolidate(repeated_attempt), [])

    def test_late_regrade_keeps_activity_order(self) -> None:
        events = [event.copy() for event in self.events]
        next(event for event in events if event["event_id"] == "E08")["occurred_at"] = "2026-12-12T12:00:00Z"
        by_criterion = {fact["criterion_id"]: fact for fact in consolidate(events)}
        self.assertEqual(by_criterion["compare_middle"]["status"], "resolved")
        self.assertEqual(by_criterion["compare_middle"]["resolution_event_ids"], ["E04", "E05"])

    def test_regrade_removes_observations_omitted_from_new_rubric(self) -> None:
        events = [event.copy() for event in self.events]
        next(event for event in events if event["event_id"] == "E08")["assessments"] = []
        self.assertEqual(consolidate(events), [])

    def test_quiz_and_feynman_activity_ids_have_separate_namespaces(self) -> None:
        events: list[LearningEvent] = [event.copy() for event in self.events]
        for event in events:
            if event["kind"] == "feynman_graded" and event["activity_id"] == "feynman-1":
                event["activity_id"] = "quiz-1"
        self.assertEqual(consolidate(events), consolidate(self.events))

    def test_reused_event_id_with_changed_payload_is_rejected(self) -> None:
        event = self.events[0]
        conflicting = dict(event, activity_id="different")
        with TemporaryDirectory() as directory:
            path = Path(directory) / "events.jsonl"
            path.write_text(f"{json.dumps(event)}\n{json.dumps(conflicting)}\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Conflicting event payload"):
                read_events(path)

    def test_same_event_id_in_two_workspaces_keeps_both_events(self) -> None:
        event = self.events[0]
        other_workspace = dict(event, workspace_id="another-workspace")
        with TemporaryDirectory() as directory:
            path = Path(directory) / "events.jsonl"
            path.write_text(f"{json.dumps(event)}\n{json.dumps(other_workspace)}\n", encoding="utf-8")
            self.assertEqual(read_events(path), [event, other_workspace])


if __name__ == "__main__":
    unittest.main()
