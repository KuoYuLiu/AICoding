import java.util.*;

public class Main {
    static class LRUCache {
        private final int cap;
        private final LinkedHashMap<Integer, Integer> map = new LinkedHashMap<>(16, 0.75f, true);

        LRUCache(int cap) {
            this.cap = cap;
        }

        int get(int key) {
            Integer v = map.get(key);
            return v == null ? -1 : v;
        }

        void put(int key, int value) {
            map.put(key, value);
            if (map.size() > cap) map.remove(map.keySet().iterator().next());
        }

        String keys() {
            ArrayList<String> k = new ArrayList<>();
            for (int key : map.keySet()) k.add(0, String.valueOf(key));
            return String.join(" ", k);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        LRUCache cache = new LRUCache(sc.nextInt());
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            int k = sc.nextInt();
            if (cmd.equals("get")) System.out.println(cache.get(k));
            else cache.put(k, sc.nextInt());
        }
        System.out.println(cache.keys());
    }
}
