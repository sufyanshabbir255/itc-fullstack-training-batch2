from kafka import KafkaConsumer
import json

from config.kafka_config import KAFKA_BROKER
from topics.topic_names import ORDER_READY

consumer = KafkaConsumer(
    ORDER_READY,
    bootstrap_servers=KAFKA_BROKER,
    auto_offset_reset="earliest",
    value_deserializer=lambda m: json.loads(m.decode("utf-8"))
)

for msg in consumer:
    order = msg.value

    print(
        f"Driver picked up order {order['order_id']} "
        f"for {order['customer']}"
    )