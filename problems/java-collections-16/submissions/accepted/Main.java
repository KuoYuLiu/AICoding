import java.util.*;

public class Main {
    static String show(TreeSet<Integer> s) {
        if (s.isEmpty()) return "empty";
        StringBuilder sb = new StringBuilder();
        for (int v : s) sb.append(sb.length() > 0 ? " " : "").append(v);
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        TreeSet<Integer> a = new TreeSet<>(), b = new TreeSet<>();
        for (int i = 0; i < n; i++) a.add(sc.nextInt());
        for (int i = 0; i < m; i++) b.add(sc.nextInt());
        TreeSet<Integer> u = new TreeSet<>(a);
        u.addAll(b);
        TreeSet<Integer> ab = new TreeSet<>(a);
        ab.removeAll(b);
        TreeSet<Integer> ba = new TreeSet<>(b);
        ba.removeAll(a);
        System.out.println(show(u));
        System.out.println(show(ab));
        System.out.println(show(ba));
    }
}
