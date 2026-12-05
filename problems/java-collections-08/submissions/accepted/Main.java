import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        HashSet<Integer> a = new HashSet<>();
        for (int i = 0; i < n; i++) a.add(sc.nextInt());
        TreeSet<Integer> both = new TreeSet<>();
        for (int i = 0; i < m; i++) {
            int x = sc.nextInt();
            if (a.contains(x)) both.add(x);
        }
        StringBuilder sb = new StringBuilder();
        for (int v : both) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(both.isEmpty() ? "none" : sb.toString());
    }
}
