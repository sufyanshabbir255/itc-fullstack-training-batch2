from kafka import KafkaProducer
import json

from config.kafka_config import KAFKA_BROKER
from topics.topic_names import FOOD_ORDERS

producer = KafkaProducer(
    bootstrap_servers=KAFKA_BROKER,
    value_serializer=lambda v: json.dumps(v).encode("utf-8")
)

order = {
    "order_id": 1,
    "customer": "John",
    "food": "Pizza",
    "quantity": 2
}

producer.send(FOOD_ORDERS, order)
producer.flush()

print("Order submitted.")