import json
import urllib.request

import config

# JSON schema type -> Python type
TYPES = {"string": str, "integer": int, "number": (int, float), "array": list}


def register_schema(schema):
    """Save the order schema in the Schema Registry. Returns the schema id."""
    body = json.dumps({"schemaType": "JSON", "schema": json.dumps(schema)})
    request = urllib.request.Request(
        config.SCHEMA_REGISTRY_URL + "/subjects/food-orders-value/versions",
        data=body.encode(),
        headers={"Content-Type": "application/json"},
    )
    response = urllib.request.urlopen(request)
    return json.loads(response.read())["id"]


def get_schema(schema_id):
    """Download a schema from the Schema Registry by its id."""
    response = urllib.request.urlopen(config.SCHEMA_REGISTRY_URL + f"/schemas/ids/{schema_id}")
    return json.loads(json.loads(response.read())["schema"])


def check_order(order, schema):
    """Raise ValueError if the order does not match the schema."""
    for field in schema["required"]:
        if field not in order:
            raise ValueError(f"missing field: {field}")
    for field, value in order.items():
        if field not in schema["properties"]:
            raise ValueError(f"unknown field: {field}")
        if not isinstance(value, TYPES[schema["properties"][field]["type"]]):
            raise ValueError(f"wrong type: {field}")