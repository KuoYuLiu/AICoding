import java.util.*;

public class Main {
    static TreeMap<String, Long> bal = new TreeMap<>();

    static void transfer(String from, String to, long amt) {
        if (!bal.containsKey(from)) throw new IllegalStateException("unknown account " + from);
        if (!bal.containsKey(to)) throw new IllegalStateException("unknown account " + to);
        if (bal.get(from) < amt) throw new IllegalStateException("insufficient funds in " + from);
        bal.put(from, bal.get(from) - amt);
        bal.put(to, bal.get(to) + amt);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) bal.put(sc.next(), sc.nextLong());
        int t = sc.nextInt();
        for (int x = 0; x < t; x++) {
            int k = sc.nextInt();
            String[] from = new String[k], to = new String[k];
            long[] amt = new long[k];
            for (int i = 0; i < k; i++) {
                from[i] = sc.next();
                to[i] = sc.next();
                amt[i] = sc.nextLong();
            }
            TreeMap<String, Long> backup = new TreeMap<>(bal);
            try {
                for (int i = 0; i < k; i++) transfer(from[i], to[i], amt[i]);
                System.out.println("commit");
            } catch (IllegalStateException e) {
                bal = backup;
                System.out.println("rollback: " + e.getMessage());
            }
        }
        for (Map.Entry<String, Long> e : bal.entrySet()) System.out.println(e.getKey() + " " + e.getValue());
    }
}
