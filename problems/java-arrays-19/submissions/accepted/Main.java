import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        long s = 0;
        for (int i = 0; i < k; i++) s += a[i];
        long best = s;
        int pos = 1;
        for (int i = k; i < n; i++) {
            s += a[i] - a[i - k];
            if (s > best) {
                best = s;
                pos = i - k + 2;
            }
        }
        System.out.println(best + " " + pos);
    }
}
