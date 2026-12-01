import json

import pytest

import schema_registry

SCHEMA = json.load(open("order_schema.json"))
ORDER = {"order_id": 1, "customer": "Ali", "restaurant": "Pizza Palace",
         "items": ["Margherita"], "total": 9.99}


def test_good_order_passes():
    schema_registry.check_order(ORDER, SCHEMA)


def test_missing_field_fails():
    with pytest.raises(ValueError):
        schema_registry.check_order({"order_id": 1}, SCHEMA)


def test_wrong_type_fails():
    with pytest.raises(ValueError):
        schema_registry.check_order({**ORDER, "total": "ten pounds"}, SCHEMA)


def test_unknown_field_fails():
    with pytest.raises(ValueError):
        schema_registry.check_order({**ORDER, "colour": "red"}, SCHEMA)