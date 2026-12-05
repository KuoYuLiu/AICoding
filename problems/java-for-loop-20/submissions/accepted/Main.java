import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long low = sc.nextLong(), best = 0;
        int lowDay = 1, buy = 0, sell = 0;
        for (int i = 2; i <= n; i++) {
            long p = sc.nextLong();
            if (p - low > best) {
                best = p - low;
                buy = lowDay;
                sell = i;
            }
            if (p < low) {
                low = p;
                lowDay = i;
            }
        }
        System.out.println(best == 0 ? "0" : best + " " + buy + " " + sell);
    }
}
