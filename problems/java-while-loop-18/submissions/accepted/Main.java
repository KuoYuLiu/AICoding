import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long x = sc.nextLong();
            int total = 0, distinct = 0;
            long d = 2;
            while (d * d <= x) {
                if (x % d == 0) {
                    distinct++;
                    while (x % d == 0) {
                        x /= d;
                        total++;
                    }
                }
                d++;
            }
            if (x > 1) {
                total++;
                distinct++;
            }
            System.out.println(total + " " + distinct);
        }
    }
}
