"""Build evidence-linked learner facts from a UTF-8 JSON Lines event log."""

import argparse
import json
from collections import defaultdict
from collections.abc import Iterable
from datetime import datetime
from itertools import groupby
from pathlib import Path
from typing import Literal, NotRequired, TypedDict
from uuid import NAMESPACE_URL, uuid5

ASSESSMENTS = {"quiz_item_graded", "feynman_graded"}
GAP_LABELS = {"missing", "incorrect"}
LABELS = GAP_LABELS | {"correct", "unverifiable"}


class Assessment(TypedDict):
    criterion_id: str
    criterion_version: str
    label: str


class LearningEvent(TypedDict):
    event_id: str
    workspace_id: str
    learner_id: str
    concept_id: str
    kind: str
    activity_id: str
    occurred_at: str
    activity_occurred_at: NotRequired[str]
    assessments: NotRequired[list[Assessment]]
    rating: NotRequired[str]


class Fact(TypedDict):
    fact_id: str
    workspace_id: str
    learner_id: str
    concept_id: str
    criterion_id: str
    criterion_version: str
    gap_label: str
    status: str
    evidence_event_ids: list[str]
    resolution_event_ids: list[str]
    rule_version: str


type ActivityKey = tuple[str, str, str, str, str]
type CriterionKey = tuple[str, str, str, str, str]
type OrderedAssessment = tuple[tuple[datetime, ActivityKey], LearningEvent, str]


def read_events(path: Path) -> list[LearningEvent]:
    events: dict[tuple[str, str, str], LearningEvent] = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        event: LearningEvent = json.loads(line)
        event_id = event["event_id"]
        key = (event["workspace_id"], event["learner_id"], event_id)
        if key in events and event != events[key]:
            raise ValueError(f"Conflicting event payload for {event_id}")
        events[key] = event
    return list(events.values())


def event_time(
    event: LearningEvent, field: Literal["occurred_at", "activity_occurred_at"] = "occurred_at"
) -> tuple[datetime, str]:
    timestamp = datetime.fromisoformat(event[field])
    if timestamp.utcoffset() is None:
        raise ValueError(f"Timestamp must have a timezone: {event['event_id']}")
    return timestamp, event["event_id"]


def consolidate(events: Iterable[LearningEvent]) -> list[Fact]:
    latest_by_activity: dict[ActivityKey, tuple[datetime, LearningEvent]] = {}
    for event in sorted(events, key=event_time):
        if event["kind"] not in ASSESSMENTS:
            continue
        scope = (event["workspace_id"], event["learner_id"], event["concept_id"])
        activity_key = (*scope, event["kind"], event["activity_id"])
        previous = latest_by_activity.get(activity_key)
        # A new grade replaces the entire old grade but keeps the activity's place in history.
        if "activity_occurred_at" in event:
            activity_time, _ = event_time(event, "activity_occurred_at")
        else:
            activity_time = previous[0] if previous else event_time(event)[0]
        latest_by_activity[activity_key] = (activity_time, event)

    by_criterion: dict[CriterionKey, list[OrderedAssessment]] = defaultdict(list)
    for activity_key, (activity_time, event) in latest_by_activity.items():
        scope = activity_key[:3]
        seen_criteria = set()
        for item in event["assessments"]:
            key = (*scope, item["criterion_id"], item["criterion_version"])
            label = item["label"]
            if key in seen_criteria or label not in LABELS:
                raise ValueError(f"Invalid criterion assessment in {event['event_id']}: {item}")
            seen_criteria.add(key)
            by_criterion[key].append(((activity_time, activity_key), event, label))

    facts: list[Fact] = []
    for key, attempts in sorted(by_criterion.items()):
        ordered = sorted(attempts, key=lambda attempt: attempt[0])
        workspace_id, learner_id, concept_id, criterion_id, criterion_version = key
        fact: Fact | None = None
        for label, streak in groupby(ordered, key=lambda attempt: attempt[2]):
            evidence_ids = [event["event_id"] for _, event, _ in streak]
            if len(evidence_ids) < 2:
                continue
            if label in GAP_LABELS:
                fact = {
                    "fact_id": str(uuid5(NAMESPACE_URL, "kpa:s12:" + json.dumps(key))),
                    "workspace_id": workspace_id,
                    "learner_id": learner_id,
                    "concept_id": concept_id,
                    "criterion_id": criterion_id,
                    "criterion_version": criterion_version,
                    "gap_label": label,
                    "status": "active",
                    "evidence_event_ids": evidence_ids,
                    "resolution_event_ids": [],
                    "rule_version": "consecutive-2-v1",
                }
            elif label == "correct" and fact is not None and fact["status"] == "active":
                fact["status"] = "resolved"
                fact["resolution_event_ids"] = evidence_ids
        if fact is not None:
            facts.append(fact)
    return facts


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("events", type=Path)
    args = parser.parse_args()
    try:
        output = consolidate(read_events(args.events))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(2, f"Invalid event input: {error}\n")
    print(json.dumps(output, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
