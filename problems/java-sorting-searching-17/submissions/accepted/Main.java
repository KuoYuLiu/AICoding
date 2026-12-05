import java.util.*;

public class Main {
    static long pieces(long[] a, long len) {
        long c = 0;
        for (long x : a) c += x / len;
        return c;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        long lo = 0, hi = 1000000000;
        while (lo < hi) {
            long mid = (lo + hi + 1) / 2;
            if (pieces(a, mid) >= k) lo = mid;
            else hi = mid - 1;
        }
        System.out.println(lo);
    }
}
