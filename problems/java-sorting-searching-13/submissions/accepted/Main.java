import java.util.*;

public class Main {
    static int firstAtLeast(int[] a, long x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int q = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            long x = sc.nextInt();
            int l = firstAtLeast(a, x), r = firstAtLeast(a, x + 1);
            sb.append(l + 1).append(" ").append(r - l).append("\n");
        }
        System.out.print(sb);
    }
}
