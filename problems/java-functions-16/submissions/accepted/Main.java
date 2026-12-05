import java.util.*;

public class Main {
    static int indexOf(int[] a, int v) {
        for (int i = 0; i < a.length; i++)
            if (a[i] == v) return i;
        return -1;
    }

    static void reverseAll(int[] a) {
        for (int i = 0, j = a.length - 1; i < j; i++, j--) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
    }

    static int countIf(int[] a, int lo, int hi) {
        int c = 0;
        for (int x : a)
            if (x >= lo && x <= hi) c++;
        return c;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int v = sc.nextInt(), lo = sc.nextInt(), hi = sc.nextInt();
        System.out.println(indexOf(a, v));
        reverseAll(a);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(a[i]).append(i + 1 < n ? " " : "");
        System.out.println(sb);
        System.out.println(countIf(a, lo, hi));
    }
}
