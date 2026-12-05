import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), ok = 0, bad = 0;
        long sum = 0;
        for (int i = 1; i <= n; i++) {
            int x = sc.nextInt();
            if (x < -50 || x > 60) {
                if (bad == 0) bad = i;
                continue;
            }
            ok++;
            sum += x;
        }
        System.out.println(ok);
        System.out.println(ok == 0 ? "N/A" : String.format("%.1f", (double) sum / ok));
        System.out.println(bad);
    }
}
