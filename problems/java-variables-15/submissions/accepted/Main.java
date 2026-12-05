import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), prev = sc.nextInt();
        int best = Integer.MIN_VALUE;
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i < n; i++) {
            int x = sc.nextInt();
            sb.append(i > 1 ? " " : "").append(x - prev);
            best = Math.max(best, x - prev);
            prev = x;
        }
        System.out.println(sb);
        System.out.println(best);
    }
}
