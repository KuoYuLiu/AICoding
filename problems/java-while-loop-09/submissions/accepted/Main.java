import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong(), a = sc.nextLong(), lo = 1, hi = n;
        StringBuilder sb = new StringBuilder();
        while (true) {
            long mid = (lo + hi) / 2;
            if (sb.length() > 0) sb.append(' ');
            sb.append(mid);
            if (mid == a) break;
            if (mid < a) lo = mid + 1;
            else hi = mid - 1;
        }
        System.out.println(sb);
    }
}
