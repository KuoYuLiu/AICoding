import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeSet<Integer> s = new TreeSet<>();
        for (int i = 0; i < n; i++) s.add(sc.nextInt());
        System.out.println(s.size());
        StringBuilder sb = new StringBuilder();
        for (int v : s) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(sb);
    }
}
