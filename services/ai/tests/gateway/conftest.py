import os

import pytest


@pytest.fixture(autouse=True)
def _ignore_local_llm_env(request: pytest.FixtureRequest, monkeypatch: pytest.MonkeyPatch) -> None:
    """Offline tests must not pick up the developer's gateway or vendor variables."""
    if request.module.__name__.endswith("test_live"):
        return
    for name in list(os.environ):
        if (
            name.startswith("KPA_LLM_")
            or name == "USE_LITELLM_PROXY"
            or name.endswith(("_API_KEY", "_API_BASE", "_BASE_URL"))
        ):
            monkeypatch.delenv(name)
