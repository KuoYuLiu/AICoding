import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long[] brk = {560000, 1260000, 2520000, 4720000};
        double[] rate = {0.05, 0.12, 0.20, 0.30, 0.40};
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            long net = Math.max(0, sc.nextLong() - 92000 - 124000);
            double tax = 0;
            long prev = 0;
            for (int i = 0; i < 5; i++) {
                long top = i < 4 ? brk[i] : net;
                if (net > prev) tax += (Math.min(net, top) - prev) * rate[i];
                prev = top;
                if (net <= top) break;
            }
            System.out.println(net + " " + (long) Math.floor(tax + 0.5));
        }
    }
}
