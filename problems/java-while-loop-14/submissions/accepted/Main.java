import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long x = sc.nextLong();
            int steps = 0;
            while (x != 1 && x != 4) {
                long s = 0;
                while (x > 0) {
                    s += (x % 10) * (x % 10);
                    x /= 10;
                }
                x = s;
                steps++;
            }
            System.out.println((x == 1 ? "happy " : "unhappy ") + steps);
        }
    }
}
