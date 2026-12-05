import java.util.*;

public class Main {
    static abstract class Listener {
        String name, topic;

        Listener(String name, String topic) {
            this.name = name;
            this.topic = topic;
        }

        abstract void onEvent(String topic, long value);
    }

    static class Printer extends Listener {
        Printer(String name, String topic) { super(name, topic); }
        void onEvent(String topic, long value) {
            System.out.println(name + " got " + topic + " " + value);
        }
    }

    static class Summer extends Listener {
        private long total = 0;
        Summer(String name, String topic) { super(name, topic); }
        void onEvent(String topic, long value) {
            total += value;
            System.out.println(name + " total " + total);
        }
    }

    static class Alert extends Listener {
        private long limit;
        Alert(String name, String topic, long limit) { super(name, topic); this.limit = limit; }
        void onEvent(String topic, long value) {
            if (value > limit) System.out.println(name + " ALERT " + value);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Listener> subs = new ArrayList<>();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("sub")) {
                String kind = sc.next(), name = sc.next(), topic = sc.next();
                if (kind.equals("printer")) subs.add(new Printer(name, topic));
                else if (kind.equals("summer")) subs.add(new Summer(name, topic));
                else subs.add(new Alert(name, topic, sc.nextLong()));
            } else if (cmd.equals("unsub")) {
                String name = sc.next();
                boolean found = false;
                for (int k = 0; k < subs.size(); k++) {
                    if (subs.get(k).name.equals(name)) {
                        subs.remove(k);
                        found = true;
                        break;
                    }
                }
                if (!found) System.out.println("no such listener");
            } else {
                String topic = sc.next();
                long value = sc.nextLong();
                boolean any = false;
                for (Listener l : subs) {
                    if (l.topic.equals(topic)) {
                        l.onEvent(topic, value);
                        any = true;
                    }
                }
                if (!any) System.out.println("no subscribers");
            }
        }
    }
}
