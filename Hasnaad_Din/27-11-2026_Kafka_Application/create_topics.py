from kafka.admin import KafkaAdminClient, NewTopic

import config

admin = KafkaAdminClient(bootstrap_servers=config.BROKERS)

admin.create_topics([
    NewTopic(config.ORDERS_TOPIC, num_partitions=3, replication_factor=3),
    NewTopic(config.DEAD_LETTER_TOPIC, num_partitions=1, replication_factor=3),
])
print("Topics created")