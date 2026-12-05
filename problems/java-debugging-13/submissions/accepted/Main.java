import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int best = sc.nextInt(), worst = best;
        for (int i = 1; i < n; i++) {
            int x = sc.nextInt();
            best = Math.max(best, x);
            worst = Math.min(worst, x);
        }
        System.out.println(best + " " + worst);
    }
}
