import json
import threading
import urllib.error
import urllib.request

import pytest

from binh_phap_ai.api import scenarios_list
from binh_phap_ai.web.server import make_server


@pytest.fixture(scope="module")
def base_url():
    srv = make_server("127.0.0.1", 0)
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()
    srv.server_close()


def _post(url, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read())


def test_index_served(base_url):
    with urllib.request.urlopen(base_url + "/") as r:
        assert "Binh Pháp AI" in r.read().decode()


def test_assess_endpoint(base_url):
    s = scenarios_list()[0]["situation"]
    out = _post(base_url + "/api/assess", {"situation": s})
    assert out["formations"] and out["stratagems"]
    assert 0 <= out["temple"]["win_probability"] <= 1


def test_simulate_endpoint(base_url):
    s = scenarios_list()[0]["situation"]
    out = _post(base_url + "/api/simulate", {"situation": s, "runs": 10})
    assert out["results"]


def test_bad_request(base_url):
    with pytest.raises(urllib.error.HTTPError) as e:
        _post(base_url + "/api/assess", {"situation": {}})
    assert e.value.code == 400


def test_no_path_traversal(base_url):
    with pytest.raises(urllib.error.HTTPError) as e:
        urllib.request.urlopen(base_url + "/../cli.py")
    assert e.value.code == 404


def test_diagram_endpoint(base_url):
    with urllib.request.urlopen(base_url + "/api/diagram/hac_duc.svg") as r:
        assert r.headers["Content-Type"].startswith("image/svg+xml")
        assert r.read().startswith(b"<svg")


def test_knowledge_includes_guide(base_url):
    with urllib.request.urlopen(base_url + "/api/knowledge") as r:
        f = json.loads(r.read())["formations"][0]
    assert f["when"] and f["units"] and f["key_weights"]["positive"]
