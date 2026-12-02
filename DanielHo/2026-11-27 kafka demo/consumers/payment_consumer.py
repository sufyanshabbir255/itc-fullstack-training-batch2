from kafka import KafkaConsumer, KafkaProducer
import json

from config.kafka_config import KAFKA_BROKER
from topics.topic_names import (
    FOOD_ORDERS,
    PAYMENT_COMPLETED,
)

consumer = KafkaConsumer(
    FOOD_ORDERS,
    bootstrap_servers=KAFKA_BROKER,
    auto_offset_reset="earliest",
    value_deserializer=lambda m: json.loads(m.decode("utf-8"))
)

producer = KafkaProducer(
    bootstrap_servers=KAFKA_BROKER,
    value_serializer=lambda v: json.dumps(v).encode("utf-8")
)

for msg in consumer:
    order = msg.value

    print(f"Payment received for Order {order['order_id']}")

    producer.send(PAYMENT_COMPLETED, order)