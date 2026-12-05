import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        while (b != 0) {
            System.out.println(a + " " + b);
            long t = a % b;
            a = b;
            b = t;
        }
        System.out.println(a);
    }
}
