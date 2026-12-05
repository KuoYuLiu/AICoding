import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        StringBuilder sb = new StringBuilder();
        for (long i = 1; i <= n; i++) {
            long v = i * i;
            if (v % 3 == 0) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(v);
            sum += v;
        }
        System.out.println(sb);
        System.out.println(sum);
    }
}
