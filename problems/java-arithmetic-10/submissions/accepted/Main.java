import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        if (b < 0) {
            a = -a;
            b = -b;
        }
        long x = Math.abs(a), y = b;
        while (y != 0) {
            long t = x % y;
            x = y;
            y = t;
        }
        a /= x;
        b /= x;
        System.out.println(b == 1 ? String.valueOf(a) : a + "/" + b);
    }
}
