import java.util.*;

public class Main {
    static String show(TreeSet<String> s) {
        return s.isEmpty() ? "none" : String.join(" ", s);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt();
        HashMap<String, TreeSet<String>> adj = new HashMap<>();
        for (int i = 0; i < m; i++) {
            String a = sc.next(), b = sc.next();
            adj.computeIfAbsent(a, k -> new TreeSet<>()).add(b);
            adj.computeIfAbsent(b, k -> new TreeSet<>()).add(a);
        }
        String x = sc.next();
        TreeSet<String> friends = adj.getOrDefault(x, new TreeSet<>());
        TreeSet<String> fof = new TreeSet<>();
        for (String f : friends)
            for (String g : adj.get(f))
                if (!g.equals(x) && !friends.contains(g)) fof.add(g);
        System.out.println(show(friends));
        System.out.println(show(fof));
    }
}
