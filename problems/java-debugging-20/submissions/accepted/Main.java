import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long low = sc.nextLong();
        if (n == 1) {
            System.out.println(0);
            return;
        }
        long best = -4000000001L;
        for (int i = 1; i < n; i++) {
            long x = sc.nextLong();
            best = Math.max(best, x - low);
            low = Math.min(low, x);
        }
        System.out.println(best);
    }
}
