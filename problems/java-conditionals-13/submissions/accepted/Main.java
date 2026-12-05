import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long m = sc.nextLong();
            long fee = m / 1440 * 300, rest = m % 1440;
            if (m < 1440) {
                if (rest > 30) fee = Math.min(300, (rest + 59) / 60 * 40);
            } else if (rest > 0) {
                fee += Math.min(300, (rest + 59) / 60 * 40);
            }
            System.out.println(fee);
        }
    }
}
