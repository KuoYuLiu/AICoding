import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] cnt = new int[10];
        for (int i = 0; i < n; i++) {
            long x = sc.nextLong();
            if (x == 0) cnt[0]++;
            while (x > 0) {
                cnt[(int) (x % 10)]++;
                x /= 10;
            }
        }
        for (int d = 0; d < 10; d++)
            if (cnt[d] > 0) System.out.println(d + " " + cnt[d]);
    }
}
