import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), best = 1, bestCount = 1;
        for (int x = 1; x <= n; x++) {
            int c = 0;
            for (int d = 1; d <= x; d++)
                if (x % d == 0) c++;
            if (c > bestCount) {
                best = x;
                bestCount = c;
            }
        }
        System.out.println(best + " " + bestCount);
    }
}
