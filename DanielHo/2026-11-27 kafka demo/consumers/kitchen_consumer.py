from kafka import KafkaConsumer, KafkaProducer
import json

from config.kafka_config import KAFKA_BROKER
from topics.topic_names import (
    PAYMENT_COMPLETED,
    ORDER_READY,
)

consumer = KafkaConsumer(
    PAYMENT_COMPLETED,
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

    print(f"Kitchen preparing {order['food']}")

    producer.send(ORDER_READY, order)
