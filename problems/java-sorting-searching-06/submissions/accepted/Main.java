import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            int x = sc.nextInt();
            int lo = 0, hi = n - 1, steps = 0;
            boolean found = false;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                steps++;
                if (a[mid] == x) {
                    found = true;
                    break;
                }
                if (a[mid] < x) lo = mid + 1;
                else hi = mid - 1;
            }
            System.out.println((found ? "yes" : "no") + " " + steps);
        }
    }
}
