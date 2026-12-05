import java.util.*;

public class Main {
    static long maxOf(long[] a, int n) {
        if (n == 1) return a[0];
        return Math.max(a[n - 1], maxOf(a, n - 1));
    }

    static long sumOf(long[] a, int n) {
        if (n == 0) return 0;
        return a[n - 1] + sumOf(a, n - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        System.out.println(maxOf(a, n) + " " + sumOf(a, n));
    }
}
