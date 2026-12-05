import java.util.*;

public class Main {
    static long mergeSort(long[] a, int lo, int hi) {
        if (hi - lo <= 1) return 0;
        int mid = (lo + hi) / 2;
        long inv = mergeSort(a, lo, mid) + mergeSort(a, mid, hi);
        long[] t = new long[hi - lo];
        int i = lo, j = mid, k = 0;
        while (i < mid || j < hi) {
            if (j >= hi || (i < mid && a[i] <= a[j])) t[k++] = a[i++];
            else {
                inv += mid - i;
                t[k++] = a[j++];
            }
        }
        System.arraycopy(t, 0, a, lo, t.length);
        return inv;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();
        long inv = mergeSort(a, 0, n);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(a[i]).append(i + 1 < n ? " " : "");
        System.out.println(sb);
        System.out.println(inv);
    }
}
