import java.util.*;

public class Main {
    static int bs(int[] a, int lo, int hi, int x) {
        if (lo > hi) return -1;
        int mid = (lo + hi) / 2;
        if (a[mid] == x) return mid + 1;
        if (a[mid] < x) return bs(a, mid + 1, hi, x);
        return bs(a, lo, mid - 1, x);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int q = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(i > 0 ? " " : "").append(bs(a, 0, n - 1, sc.nextInt()));
        System.out.println(sb);
    }
}
