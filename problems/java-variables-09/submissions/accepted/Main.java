import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong(), k = sc.nextLong();
        for (long i = 0; i < k % 3; i++) {
            long t = a;
            a = b;
            b = c;
            c = t;
        }
        System.out.println(a + " " + b + " " + c);
    }
}
