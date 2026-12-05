import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeSet<Long> s = new TreeSet<>();
        for (int i = 0; i < n; i++) s.add(sc.nextLong());
        int best = 0;
        long start = 0;
        for (long v : s) {
            if (s.contains(v - 1)) continue;
            int len = 1;
            while (s.contains(v + len)) len++;
            if (len > best) {
                best = len;
                start = v;
            }
        }
        System.out.println(best + " " + start);
    }
}
