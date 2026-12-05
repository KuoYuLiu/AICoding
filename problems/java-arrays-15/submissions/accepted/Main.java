import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int bi = 0, bj = 1;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (Math.abs(a[i] - a[j]) < Math.abs(a[bi] - a[bj])) {
                    bi = i;
                    bj = j;
                }
        System.out.println(Math.min(a[bi], a[bj]) + " " + Math.max(a[bi], a[bj]));
    }
}
