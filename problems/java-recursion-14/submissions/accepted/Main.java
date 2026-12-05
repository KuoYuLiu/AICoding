import java.util.*;

public class Main {
    static int count(int[] a, int i, int left) {
        if (left == 0) return 1;
        if (i == a.length || left < 0) return 0;
        return count(a, i + 1, left - a[i]) + count(a, i + 1, left);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), t = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        System.out.println(count(a, 0, t));
    }
}
