"""内存限流工具。"""


# 迁移说明：
# 修改原因：该模块承载业务逻辑，不应继续放在 utils_pkg 这种通用工具包中。
# 修改方式：按照 Scout 的归位方案迁移到 core 对应业务模块，并只调整必要的内部导入路径。
# 目的：让业务代码按领域归属维护，同时保留根 utils.py 和 utils_pkg shim 的旧导入兼容性。
import asyncio
from collections import defaultdict, deque
from time import time


class InMemoryRateLimiter:
    MAX_KEYS = 4096

    def __init__(self):
        self.requests = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def is_rate_limited(self, key: str, limits) -> bool:
        if not limits:
            return False
        async with self._lock:
            now = time()
            max_period = max(period for _, period in limits)
            cutoff_max = now - max_period
            bucket = self.requests.get(key)
            if bucket is not None:
                if not isinstance(bucket, deque):
                    bucket = deque(req for req in bucket if req > cutoff_max)
                    self.requests[key] = bucket
                else:
                    while bucket and bucket[0] <= cutoff_max:
                        bucket.popleft()

            for limit, period in limits:
                if limit <= 0:
                    if bucket is not None and not bucket:
                        self.requests.pop(key, None)
                    return True
                if not bucket:
                    continue
                cutoff = now - period
                if bucket[-1] <= cutoff:
                    recent_count = 0
                elif bucket[0] > cutoff:
                    recent_count = len(bucket)
                else:
                    recent_count = 0
                    for req in reversed(bucket):
                        if req <= cutoff:
                            break
                        recent_count += 1
                if recent_count >= limit:
                    if not bucket:
                        self.requests.pop(key, None)
                    return True

            if bucket is None:
                bucket = deque()
                self.requests[key] = bucket
            bucket.append(now)

            if len(self.requests) > self.MAX_KEYS:
                expired_keys = [k for k, v in self.requests.items() if not v or v[-1] <= cutoff_max]
                for k in expired_keys:
                    self.requests.pop(k, None)
                while len(self.requests) > self.MAX_KEYS:
                    oldest_key = next(iter(self.requests))
                    self.requests.pop(oldest_key, None)

            return False
