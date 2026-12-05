import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long t = sc.nextLong();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        Arrays.sort(a);
        int lo = 0, hi = n - 1;
        while (lo < hi) {
            long s = a[lo] + a[hi];
            if (s == t) {
                System.out.println(a[lo] + " " + a[hi]);
                return;
            }
            if (s < t) lo++;
            else hi--;
        }
        System.out.println("none");
    }
}
