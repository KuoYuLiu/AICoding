class Notifier:
    channel = "base"

    def format(self, msg):
        return msg

    def send(self, user, msg):
        return f"[{self.channel}] {user}: {self.format(msg)}"

class Email(Notifier):
    channel = "email"

    def format(self, msg):
        return "主旨：" + msg

class SMS(Notifier):
    channel = "sms"

    def format(self, msg):
        return msg if len(msg) <= 10 else msg[:10] + "..."

class Push(Notifier):
    channel = "push"

notifiers = {cls.channel: cls() for cls in (Email, SMS, Push)}
n = int(input())
for _ in range(n):
    channel, user, msg = input().split(" ", 2)
    if channel in notifiers:
        print(notifiers[channel].send(user, msg))
    else:
        print(f"不支援 {channel}")
